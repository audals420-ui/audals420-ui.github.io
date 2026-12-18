"""생기부 정리 데이터. /record/ 페이지 하나가 된다.
학기 → 과목 → 탐구 id 순서로 적는다. 제목 · 요약 · 구분 · 시기 · 상태는 research_data.py의 같은 id에서 가져오므로 여기에 다시 쓰지 않는다.
link는 그 과목에서 배운 내용과 탐구가 이어지는 지점을 한 줄로 적는다.
생기부에 적힌 문구는 싣지 않는다. 직접 한 활동만 적는다."""

RECORD = [
    dict(key="2026-2", term="2026 · 2학기", subjects=[
        dict(key="calculus1", name="미적분Ⅰ", ids=["tardiness-probability-map"],
             link="변화율로 세운 미분방정식과 오일러 근사, 지각 확률 함수의 평균변화율"),
        dict(key="algebra", name="대수", ids=["tendon-capstan"],
             link="등비수열의 극한, 지수와 로그, 삼각함수"),
        dict(key="physics", name="물리", ids=["cansat-reaction-sphere"],
             link="전자기와 양자: 직류 모터의 토크와 역기전력, 각운동량 보존"),
        dict(key="chemistry", name="화학", ids=["niti-selective-oxidation"],
             link="자유 에너지로 본 반응의 자발성, 반응 속도와 활성화 에너지"),
        dict(key="biology", name="생명과학", ids=["actn3-strength-variation", "lambda-dna-electrophoresis"],
             link="생물의 유전: 돌연변이와 단백질, 하디-바인베르크 평형, 제한효소와 전기영동"),
        dict(key="earth", name="지구과학", ids=["elnino-cheongju-rain", "seismic-poisson-ratio"],
             link="지구시스템과학: 엘니뇨와 기후, 지진파와 지구 내부 구조"),
    ]),
]
