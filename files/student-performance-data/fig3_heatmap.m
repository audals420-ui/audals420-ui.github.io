%% 자료 3. 수면시간 × 공부시간에 따른 평균 시험점수 히트맵
% - 필요: MATLAB R2020a 이상 (추가 툴박스 필요 없음)
% - 같은 폴더에 sleep_study_score.csv 를 두고 실행하세요.
% - 실행하면 같은 폴더에 fig3_heatmap.png (300 dpi) 가 저장됩니다.

clear; clc; close all;

%% 0. 바꾸고 싶은 설정
titleText    = '수면시간이 달라도 색은 거의 그대로, 점수를 가르는 건 공부시간';
minCellN     = 15;        % 학생 수가 이보다 적은 칸은 기울임꼴로 표시
outName      = 'fig3_heatmap.png';

%% 1. 데이터 불러오기
here = fileparts(mfilename('fullpath'));
if isempty(here), here = pwd; end
T = readtable(fullfile(here, 'sleep_study_score.csv'));

sleep = T.Sleep_Hours;      % 하루 평균 수면시간 (시간)
study = T.Hours_Studied;    % 주당 공부시간 (시간)
score = T.Exam_Score;       % 시험점수

% 100점 초과 이상치 제외 (원자료에 101점 1명)
keep  = score <= 100;
nOut  = sum(~keep);
sleep = sleep(keep);  study = study(keep);  score = score(keep);

%% 2. 구간 나누기 → 칸별 평균 점수(M)와 학생 수(N)
sleepLevels = (4:10)';                                  % 세로축: 수면 4~10시간
studyEdges  = [1 11 15 19 23 27 31 Inf];                % 가로축: 공부시간 7구간
studyLabels = {'10 이하','11–14','15–18','19–22','23–26','27–30','31 이상'};

nR  = numel(sleepLevels);
nC  = numel(studyLabels);
row = sleep - sleepLevels(1) + 1;                       % 4시간 → 1행, 10시간 → 7행
col = discretize(study, studyEdges);
ok  = ~isnan(col) & row >= 1 & row <= nR;

N = accumarray([row(ok) col(ok)], 1,         [nR nC]);
S = accumarray([row(ok) col(ok)], score(ok), [nR nC]);
M = S ./ N;
M(N == 0) = NaN;

% 상관계수 (기본 함수 corrcoef 사용)
R = corrcoef([sleep study score]);
rSleepScore = R(1,3);
rStudyScore = R(2,3);
rSleepStudy = R(1,2);

%% 3. 색·글꼴 준비
bg   = [1 1 1];
ink  = [0.043 0.043 0.043];     % 본문 글자색
ink2 = [0.32 0.32 0.31];        % 보조 글자색

% 단일 색상(파랑) 순차 컬러맵: 밝을수록 낮은 점수, 진할수록 높은 점수
hex  = ["#eef5fd" "#cde2fb" "#9ec5f4" "#6da7ec" "#3987e5" ...
        "#2a78d6" "#1c5cab" "#104281" "#0d366b"];
anchors = hex2rgb(hex);
cmap = interp1(linspace(0,1,size(anchors,1)), anchors, linspace(0,1,256));

cmin = floor(min(M(:)));
cmax = ceil(max(M(:)));

% 한글 글꼴 자동 선택 (Windows / Mac / Linux)
cands = {'Malgun Gothic','맑은 고딕','Apple SD Gothic Neo','AppleGothic', ...
         'NanumGothic','나눔고딕','Noto Sans CJK KR'};
fl = listfonts;
fontName = get(groot, 'defaultAxesFontName');
for k = 1:numel(cands)
    if any(strcmpi(fl, cands{k})), fontName = cands{k}; break; end
end

%% 4. 히트맵 그리기
fig = figure('Color', bg, 'Units', 'pixels', 'Position', [80 80 1200 780]);
axPos = [0.12 0.17 0.70 0.63];
ax = axes(fig, 'Units', 'normalized', 'Position', axPos);

imagesc(ax, 1:nC, 1:nR, M, 'AlphaData', ~isnan(M));
set(ax, 'YDir', 'normal', 'CLim', [cmin cmax]);
colormap(ax, cmap);
hold(ax, 'on');

% 칸 사이 흰 간격
for x = 1.5:1:nC-0.5
    plot(ax, [x x], [0.5 nR+0.5], '-', 'Color', bg, 'LineWidth', 3);
end
for y = 1.5:1:nR-0.5
    plot(ax, [0.5 nC+0.5], [y y], '-', 'Color', bg, 'LineWidth', 3);
end

% 칸 안 숫자: 평균 점수(굵게) + 학생 수(작게)
for i = 1:nR
    for j = 1:nC
        if isnan(M(i,j)), continue; end
        v  = (M(i,j) - cmin) / (cmax - cmin);
        cc = cmap(round(min(max(v,0),1) * 255) + 1, :); % 이 칸의 실제 색
        if relLum(cc) < 0.18
            tc = [1 1 1];                               % 진한 칸 → 흰 글씨
        else
            tc = ink;                                   % 밝은 칸 → 검은 글씨
        end
        tc2 = 0.72 * tc + 0.28 * cc;                    % 학생 수는 살짝 흐리게
        fa = 'normal';
        if N(i,j) < minCellN, fa = 'italic'; end

        text(ax, j, i + 0.09, sprintf('%.1f', M(i,j)), ...
            'HorizontalAlignment', 'center', 'VerticalAlignment', 'middle', ...
            'FontName', fontName, 'FontSize', 13, 'FontWeight', 'bold', ...
            'Color', tc, 'FontAngle', fa);
        text(ax, j, i - 0.24, sprintf('n=%d', N(i,j)), ...
            'HorizontalAlignment', 'center', 'VerticalAlignment', 'middle', ...
            'FontName', fontName, 'FontSize', 9, 'Color', tc2, 'FontAngle', fa);
    end
end

% 축 꾸미기
set(ax, 'XTick', 1:nC, 'XTickLabel', studyLabels, ...
        'YTick', 1:nR, 'YTickLabel', compose('%d시간', sleepLevels), ...
        'TickLength', [0 0], 'FontName', fontName, 'FontSize', 12, ...
        'XColor', ink2, 'YColor', ink2, 'Box', 'off', 'LineWidth', 0.5, ...
        'XLim', [0.5 nC+0.5], 'YLim', [0.5 nR+0.5]);
xlabel(ax, '주당 공부시간 (시간)', 'FontName', fontName, 'FontSize', 13, 'Color', ink);
ylabel(ax, '하루 수면시간',        'FontName', fontName, 'FontSize', 13, 'Color', ink);

% 컬러바
cb = colorbar(ax);
cb.Ticks      = cmin:1:cmax;
cb.FontName   = fontName;
cb.FontSize   = 11;
cb.Color      = ink2;
cb.Box        = 'off';
cb.TickLength = 0;
cb.Label.String   = '평균 시험점수 (점)';
cb.Label.FontName = fontName;
cb.Label.FontSize = 12;
cb.Label.Color    = ink;
cb.Position = [0.855 axPos(2) 0.022 axPos(4)];
ax.Position = axPos;                                   % 컬러바 때문에 줄어든 크기 복구

%% 5. 제목·부제·주석
annotation(fig, 'textbox', [axPos(1) 0.895 0.85 0.07], 'String', titleText, ...
    'FontName', fontName, 'FontSize', 17, 'FontWeight', 'bold', 'Color', ink, ...
    'EdgeColor', 'none', 'Margin', 0, ...
    'HorizontalAlignment', 'left', 'VerticalAlignment', 'bottom');

annotation(fig, 'textbox', [axPos(1) 0.835 0.85 0.05], ...
    'String', sprintf('수면시간 × 공부시간 구간별 평균 시험점수 (학생 %d명)', numel(score)), ...
    'FontName', fontName, 'FontSize', 12, 'Color', ink2, ...
    'EdgeColor', 'none', 'Margin', 0, ...
    'HorizontalAlignment', 'left', 'VerticalAlignment', 'bottom');

noteText = { ...
    sprintf('상관계수   r(수면, 점수) = %.2f     r(공부, 점수) = %.2f     r(수면, 공부) = %.2f', ...
            rSleepScore, rStudyScore, rSleepStudy), ...
    sprintf('칸 안 숫자: 평균 점수 / n = 학생 수 · 기울임꼴은 학생 수 %d명 미만 · 시험점수 100점 초과 %d명 제외', ...
            minCellN, nOut)};
annotation(fig, 'textbox', [axPos(1) 0.015 0.85 0.07], 'String', noteText, ...
    'FontName', fontName, 'FontSize', 10, 'Color', ink2, ...
    'EdgeColor', 'none', 'Margin', 0, ...
    'HorizontalAlignment', 'left', 'VerticalAlignment', 'bottom');

%% 6. 그림 저장 (300 dpi)
outFile = fullfile(here, outName);
if exist('exportgraphics', 'file')
    exportgraphics(fig, outFile, 'Resolution', 300, 'BackgroundColor', bg);
else
    set(fig, 'PaperPositionMode', 'auto', 'InvertHardcopy', 'off');
    print(fig, outFile, '-dpng', '-r300');
end
fprintf('저장 완료: %s\n', outFile);

%% ---- 보조 함수 ----
function rgb = hex2rgb(h)
    h = char(erase(h, "#"));
    rgb = [hex2dec(h(:,1:2)) hex2dec(h(:,3:4)) hex2dec(h(:,5:6))] / 255;
end

function L = relLum(c)
    % 색의 상대 휘도 (글자색을 흰색/검은색 중 무엇으로 할지 판단)
    lin = c / 12.92;
    hi  = c > 0.04045;
    lin(hi) = ((c(hi) + 0.055) / 1.055) .^ 2.4;
    L = 0.2126 * lin(1) + 0.7152 * lin(2) + 0.0722 * lin(3);
end
