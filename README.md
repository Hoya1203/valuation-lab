# Valuation Lab

삼성전자·현대차·KB금융·네이버·셀트리온 5개 기업의 2021~2025년 연결 재무제표로, 현재 주가가 적정가치에 비해 어느 수준인지 여러 지표로 비교하는 도구입니다.
PER·PBR·PSR·EV/EBITDA·배당수익률·ROE·부채비율을 업종 비교군과 나란히 보고, PER·PBR 5개년 밴드에서 현재 배수의 위치를 확인합니다.
DCF는 5년 FCF(영업현금흐름 − 설비투자) 할인과 영구성장 말기가치로 주당가치를 구하며, 할인율 ±1%p·성장률 ±2%p 민감도 표와 보수·기본·낙관 시나리오를 함께 봅니다. 은행인 KB금융과, 할부·리스 금융 자회사가 연결돼 FCF가 대부분 음수인 현대차는 DCF와 EV/EBITDA에서 제외했습니다.
재무 수치는 S&P Global 집계(StockAnalysis.com) 연결 기준, 연말 주가는 네이버증권 종가이며 업종 비교군은 가상 데이터입니다. 학습용 정리본으로 투자 권유가 아닙니다.
로컬 실행: `npm install` 후 `npm run dev` (정적 빌드 `npm run build` → `dist/`). 시나리오를 서버에 저장하려면 `pip install -r requirements.txt` 후 `uvicorn main:app --app-dir backend --port 8000`을 함께 띄우면 됩니다.
데모: https://hoya1203.github.io/valuation-lab/
