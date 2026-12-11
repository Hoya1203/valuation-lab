# Valuation Lab

삼성전자·현대차·KB금융·네이버·셀트리온 5개 기업의 2020~2024년 재무제표로, 현재 주가가 적정가치에 비해 어느 수준인지 여러 지표로 비교하는 도구입니다.
PER·PBR·PSR·EV/EBITDA·배당수익률·ROE·부채비율을 업종 비교군과 나란히 보고, PER·PBR 5개년 밴드에서 현재 배수의 위치를 확인합니다.
DCF는 5년 FCFF 할인과 영구성장 말기가치로 주당가치를 구하며, 할인율 ±1%p·성장률 ±2%p 민감도 표와 보수·기본·낙관 시나리오를 함께 봅니다. 은행인 KB금융은 DCF와 EV/EBITDA에서 제외했습니다.
재무·주가 수치와 비교군은 교육용 샘플 데이터로, 실제 공시 자료나 투자 권유가 아닙니다.
로컬 실행: `npm install` 후 `npm run dev` (정적 빌드 `npm run build` → `dist/`). 시나리오를 서버에 저장하려면 `pip install -r requirements.txt` 후 `uvicorn main:app --app-dir backend --port 8000`을 함께 띄우면 됩니다.
데모: https://hoya1203.github.io/valuation-lab/
