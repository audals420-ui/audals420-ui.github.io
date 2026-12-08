%% 수면시간 × 공부시간 → 시험점수 3차원 곡면 그래프
% - 필요: MATLAB R2020a 이상 (추가 툴박스 필요 없음)
% - 같은 폴더에 sleep_study_score.csv 를 두고 실행하세요.
% - 실행하면 같은 폴더에 fig3_surface3d.png (300 dpi) 가 저장됩니다.
%
% 곡면 만드는 방법: 격자의 각 점에서 가까운 학생일수록 큰 가중치를 주는
% 가우시안 가중평균(커널 평활)으로 '그 수면·공부시간 학생의 평균 점수'를 추정합니다.

clear; clc; close all;

%% 0. 바꾸고 싶은 설정
titleText  = '수면시간·공부시간에 따른 평균 시험점수 (3차원 곡면)';
cmapName   = 'turbo';   % 'turbo'(사진 느낌), 'jet', 'parula' 중 선택
hx         = 3;         % 공부시간 방향 평활 폭 (시간) - 작을수록 울퉁불퉁
hy         = 0.8;       % 수면시간 방향 평활 폭 (시간)
showPoints = true;      % 실제 구간 평균(검은 점) 표시 여부
viewAngle  = [-37.5 30];% 보는 각도 [방위각 고도각]
outName    = 'fig3_surface3d.png';

%% 1. 데이터 불러오기
% 데이터(6,607명)는 이 파일 맨 아래 studentData 함수 안에 들어 있어서
% CSV 파일 없이 어느 폴더에서든 실행됩니다.
D = studentData();
here = pwd;                 % 그림은 MATLAB '현재 폴더'에 저장

sleep = D(:,1);             % 하루 평균 수면시간 (시간)
study = D(:,2);             % 주당 공부시간 (시간)
score = D(:,3);             % 시험점수

keep  = score <= 100;                 % 101점 이상치 1명 제외
sleep = sleep(keep);  study = study(keep);  score = score(keep);

%% 2. 격자 위에서 평균 점수 추정 (가우시안 가중평균)
xg = linspace(6, 36, 31);             % 공부시간 축 (학생이 충분한 범위만; 양 끝은 학생이 적어 튐)
yg = linspace(4, 10, 25);             % 수면시간 축
[X, Y] = meshgrid(xg, yg);
Z = nan(size(X));

for k = 1:numel(X)
    w    = exp(-0.5 * ((study - X(k)) / hx).^2 ...
               -0.5 * ((sleep - Y(k)) / hy).^2);
    Z(k) = sum(w .* score) / sum(w);
end

%% 3. 실제 구간 평균 (히트맵과 같은 구간)
studyEdges   = [1 11 15 19 23 27 31 Inf];
studyCenters = [7 13 17 21 25 29 34];   % 각 구간의 대표값(평균 근처)
sleepLevels  = (4:10)';
row = sleep - 3;
col = discretize(study, studyEdges);
ok  = ~isnan(col) & row >= 1 & row <= 7;
N   = accumarray([row(ok) col(ok)], 1,         [7 7]);
S   = accumarray([row(ok) col(ok)], score(ok), [7 7]);
M   = S ./ N;
[PX, PY] = meshgrid(studyCenters, sleepLevels);

%% 4. 글꼴
cands = {'Malgun Gothic','맑은 고딕','Apple SD Gothic Neo','AppleGothic', ...
         'NanumGothic','나눔고딕','Noto Sans CJK KR'};
fl = listfonts;
fontName = get(groot, 'defaultAxesFontName');
for k = 1:numel(cands)
    if any(strcmpi(fl, cands{k})), fontName = cands{k}; break; end
end

%% 5. 3차원 곡면 그리기
fig = figure('Color', 'w', 'Units', 'pixels', 'Position', [80 80 1100 800]);
ax  = axes(fig);

s = surf(ax, X, Y, Z);
s.FaceColor = 'interp';
s.EdgeColor = [0.10 0.10 0.10];
s.EdgeAlpha = 0.35;
s.LineWidth = 0.4;
hold(ax, 'on');

if showPoints
    scatter3(ax, PX(N >= 15), PY(N >= 15), M(N >= 15), 36, 'k', 'filled', ...
        'MarkerEdgeColor', 'w', 'LineWidth', 0.8);
end

% 컬러맵 (turbo 가 없는 구버전이면 jet 사용)
if strcmp(cmapName, 'turbo') && ~exist('turbo', 'file')
    cmapName = 'jet';
end
colormap(ax, feval(cmapName, 256));

zmin = floor(min([Z(:); M(N >= 15)]));
zmax = ceil(max([Z(:); M(N >= 15)]));
set(ax, 'CLim', [zmin zmax], 'ZLim', [zmin zmax], ...
        'XLim', [xg(1) xg(end)], 'YLim', [yg(1) yg(end)], ...
        'YTick', 4:10, 'XTick', 0:5:40, ...
        'FontName', fontName, 'FontSize', 11, ...
        'Box', 'on', 'BoxStyle', 'full', 'LineWidth', 0.6);
grid(ax, 'on');
ax.GridLineStyle = ':';
ax.GridAlpha     = 0.5;
view(ax, viewAngle);

xlabel(ax, '주당 공부시간 (시간)', 'FontName', fontName, 'FontSize', 13);
ylabel(ax, '하루 수면시간 (시간)', 'FontName', fontName, 'FontSize', 13);
zlabel(ax, '평균 시험점수 (점)',   'FontName', fontName, 'FontSize', 13);
title(ax, titleText, 'FontName', fontName, 'FontSize', 15, 'FontWeight', 'bold');

cb = colorbar(ax);
cb.Label.String   = '평균 시험점수 (점)';
cb.Label.FontName = fontName;
cb.Label.FontSize = 12;
cb.FontName       = fontName;

if showPoints
    legend(ax, {'추정 곡면', '실제 구간 평균'}, 'Location', 'northeast', ...
        'FontName', fontName, 'FontSize', 11, 'Box', 'off');
end

%% 6. 저장 (300 dpi)
outFile = fullfile(here, outName);
if exist('exportgraphics', 'file')
    exportgraphics(fig, outFile, 'Resolution', 300, 'BackgroundColor', 'white');
else
    set(fig, 'PaperPositionMode', 'auto', 'InvertHardcopy', 'off');
    print(fig, outFile, '-dpng', '-r300');
end
fprintf('저장 완료: %s\n', outFile);

% 팁: 그림 창에서 '3차원 회전' 버튼(또는 rotate3d on)으로 돌려 보며
%     가장 잘 보이는 각도를 찾은 뒤, 그때의 [az, el] = view; 값을 viewAngle에 넣으세요.
