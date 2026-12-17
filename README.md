# PoE2 개인 필터 · GitHub 관리와 갱신

[filtertales 저장소](https://github.com/gnfpscl2-collab/filtertales)에서 리그·표시·음원을 관리하고 **GitHub Actions가 시세를 반영해 필터 4종을 생성**합니다. PC에서 PowerShell이나 갱신 프로그램을 실행할 필요가 없습니다.

## 공식 홈페이지용 최신 TXT

- [tw-normal.filter.txt](https://raw.githubusercontent.com/gnfpscl2-collab/filtertales/filter-sources/tw-normal.filter.txt)
- [tw-hard.filter.txt](https://raw.githubusercontent.com/gnfpscl2-collab/filtertales/filter-sources/tw-hard.filter.txt)
- [tw_hell_CT.filter.txt](https://raw.githubusercontent.com/gnfpscl2-collab/filtertales/filter-sources/tw_hell_CT.filter.txt)
- [tw_hell_PT.filter.txt](https://raw.githubusercontent.com/gnfpscl2-collab/filtertales/filter-sources/tw_hell_PT.filter.txt)

정복자 리그 공식 시세가 검증되면 GitHub Actions가 같은 주소의 TXT 네 개를 함께 갱신합니다. 시세 확인이나 생성에 실패하면 마지막으로 게시한 파일을 제공합니다. 링크를 열고 전체 내용을 복사한 뒤 공식 홈페이지에서 같은 이름의 필터 본문을 교체합니다.

## 생성 결과 받기와 설치

1. [Actions](https://github.com/gnfpscl2-collab/filtertales/actions)의 **Update PoE2 Filters → Run workflow**에서 실행합니다. 기본 리그는 정식 출시 소프트코어 **Conquerors of Wraeclast**이며 다른 리그는 정확한 이름으로 지정합니다.
2. 초록색으로 완료된 실행의 **Artifacts → poe2-personal-filters** ZIP을 받습니다. 로그인이 필요할 수 있고 결과는 7일간 보관됩니다.
3. 게임의 **설정 → 아이템 필터 → 폴더 열기**로 실제 필터 폴더를 엽니다. Windows 기본 위치는 **%USERPROFILE%\Documents\My Games\Path of Exile 2**입니다. 문서 폴더가 이동했다면 게임이 여는 위치를 사용합니다.
4. ZIP의 **.filter 4개와 sounds 폴더**를 복사합니다. .filter는 필터 폴더 바로 아래에 두며 onlinefilters 안에 넣지 않습니다.
5. 원하는 파일을 선택하고 게임에서 다시 불러옵니다. 반영되지 않으면 게임을 다시 시작합니다.

음원이 활성화된 결과 ZIP은 **필터 4개·WAV 6개·홈페이지 등록용 TXT 4개·last-update.json**으로 구성됩니다. 등록용 TXT는 website-sources 폴더에 있으며 해당 .filter와 바이트가 같은 전체 소스입니다. 게임에는 .filter와 sounds만 복사합니다. 보고서의 **CustomSoundsEnabled**, **SoundFiles**, **WebsiteSources**, 자료 시간을 확인하세요. 커스텀 음원을 끈 결과에는 WAV가 없습니다. GitHub가 새 결과를 만들어도 게임 폴더의 파일은 직접 복사·재로드해야 합니다. [NeverSink 설치 안내](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2/blob/1.0.0a/README.md)

**PoE2 1.0.0 출시본**은 분리된 세 방패 클래스와 한손검·양손검·단검·덫에 기존 장비 기준을 적용합니다. 네 필터의 이름은 그대로 사용합니다. 홈페이지에 이미 등록했다면 기존 필터의 본문에 같은 이름의 TXT 전체를 붙여 넣습니다. 새 리그에 완료된 화폐교환 표본이 충분히 쌓일 때까지는 1.0 기본본을 사용하세요. 기본본은 정적 NeverSink 등급과 개인 규칙을 사용합니다. [공식 1.0 필터 변경](https://pathofexile2.com/news/1420)

기본 브랜치의 변경·수동 실행·**매시간 17분**에 온라인 결과를 생성합니다. PR과 다른 브랜치는 검사와 오프라인 생성만 검증합니다. 예약 실행은 기본 브랜치에서만 동작하고 지연·누락될 수 있습니다. 공개 저장소가 60일간 비활성이면 예약이 중지될 수 있으며 포크도 별도 활성화가 필요할 수 있습니다. [GitHub 예약 실행](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), [활성화 안내](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)

## 네 필터와 적용 구간

| 파일 | 권장 캐릭터 레벨 | 일반 장비 아이템 레벨 조건 | 원본 |
| --- | --- | --- | --- |
| tw-normal.filter | 1–65 | 1–65 | NeverSink Regular |
| tw-hard.filter | 65–90 | 65 이상 | NeverSink Semi-Strict |
| tw_hell_CT.filter | 90 이상 | 82 이상, 아래 보호 예외 적용 | NeverSink Semi-Strict + 개인 엄격화 |
| tw_hell_PT.filter | 90 이상 | 일반 장비 수집 대신 허용 분류만 표시 | NeverSink Semi-Strict + PT 선별 |

기존 tw-hell은 **tw_hell_CT**로 이어집니다. CT는 기존 수집 조건에 기회의 오브용 베이스를 추가하고, **tw_hell_PT**는 화폐·특출난 베이스/상태·상위 고유·기회의 오브용 베이스·서판·경로석을 선별합니다. PT에는 CT의 일반 미감정 장비·80레벨 장신구/주얼·75레벨 장갑 수집 예외를 적용하지 않습니다. 두 모드의 정확한 허용 분류와 한계는 [HELL-MODES.ko.md](HELL-MODES.ko.md)에 있습니다.

**PT는 같은 리그의 검증된 개당 교환 가치가 1 Chaos 이상인 품목을 콘텐츠 선별·하위 재료·젬 숨김보다 먼저 표시합니다.** 요청한 균열·심연·환영·에센스·화폐·사원·조각·의식·영혼 핵·우상·미가공 젬·탐험·혈통 젬과 기존 룬 매핑을 점검합니다. 개당 1 Divine 이상 S+·0161.wav가 이 보호보다 먼저 적용됩니다. 일반 서판 가격으로 같은 베이스의 고유 서판을 승격하지 않습니다.

**골드(Gold)는 tw-hard·tw_hell_CT·tw_hell_PT에서 중첩 수량과 지역 레벨에 관계없이 숨깁니다.** tw-normal은 기존 NeverSink 골드 표시를 유지합니다. 원본 골드 표시 규칙보다 앞에 별도 숨김을 적용합니다.

**권장 캐릭터 레벨과 드롭 아이템 레벨은 서로 다른 기준입니다.** 캐릭터 65와 90은 전환 권장 구간에 겹치며 게임에서 직접 필터를 바꿉니다. 캐릭터 레벨을 직접 검사하거나 자동 전환하는 기능은 없습니다. 실제 일반 장비 조건은 normal 1–65·hard 65 이상·hell_CT 82 이상입니다. hell_CT는 아래 무기·방어구 수집 조건과 장신구·주얼의 별도 기준을 사용합니다.

normal·hard는 일반·마법·희귀 무기·방어구·장신구 27개 클래스에 아이템 레벨 범위를 적용합니다. 두 필터 모두 해당 범위의 장비가 NeverSink의 일반 장비 숨김 규칙에 걸리면 표시합니다. 먼저 맞는 육성·특수 베이스 규칙의 표시와 음원을 우선합니다. hell_CT는 아래 무기·방어구 24개 클래스와 비고유 장신구·주얼의 별도 조건을 사용합니다.

**hard·hell_CT의 일반·마법·희귀 장갑(Gloves)은 아이템 레벨이 정확히 75일 때 A급으로 표시**해 주황 글씨·주황 테두리·흰 배경·0103.wav를 적용합니다. 앞쪽 특수 베이스·특수 상태와 미감정 등급 3 이상 장갑은 기존 표시·음원 우선순위를 유지합니다. 고유 장갑은 기존 고유 선별을, 75 이외 레벨 장갑은 각 필터의 기본 수집 조건을 따릅니다. 실제 가격에 따른 승격이 아닌 사용자 지정 표시 예외이며 tw-normal에는 적용하지 않습니다.

범위 숨김은 원본 **0800** 뒤, 실제 **0900** 앞에 있습니다. 앞쪽의 특수 베이스·고품질·추가 소켓·특수 상태 보호는 구간 밖에서도 작동합니다. 1·2단계는 원본의 제작용·미감정 보호와 일부 T2 예외도 유지합니다. 3단계에는 아래 엄격화 조건을 추가합니다.

hard의 하한은 드롭된 장비 자체의 아이템 레벨(`ItemLevel`) 65입니다. `AreaLevel`은 지역 레벨이고 `DropLevel`은 베이스의 드롭 시작 레벨입니다. [GGG 공식 조건](https://www.pathofexile.com/item-filter/about)

구간은 **config.json → profiles**에서 수정합니다. minItemLevel은 하한, maxItemLevel의 0은 상한 없음이며 sourceMode는 고정 원본을 고릅니다. 리그는 league에서 지정하고 하드코어·스탠더드·이벤트 시장을 혼합하지 않습니다.

## hard와 두 hell의 화폐와 재료 기준

**tw-hard는 materialTier: "greater", tw_hell_CT·tw_hell_PT는 materialTier: "greater-exalted"**를 사용합니다. tw-normal의 화폐·재료 표시에는 이 제한을 적용하지 않습니다. 아래 숨김은 정확한 아이템 이름으로 적용하며 수량이 많아도 해제되지 않습니다.

| 품목 예시 | tw-hard | tw_hell_CT·tw_hell_PT |
| --- | --- | --- |
| 제왕의 오브 파편, 일반 제왕 오브, 하급 쥬얼러·기본 품질 재료 | 숨김 | 숨김 |
| 일반 엑잘티드 오브(Exalted Orb)·연금술의 오브(Orb of Alchemy) | 숨김 | 표시 |
| Greater Regal Orb, Greater Jeweller's Orb, Greater Orb of Augmentation, Greater Orb of Transmutation | 표시 | 숨김 |
| Greater Exalted Orb, Greater Chaos Orb, Chaos Orb | 표시 | 표시 |
| Perfect Regal/Exalted/Chaos/Jeweller's Orb, Divine, Mirror, Hinekora | 표시 | 표시 |
| Perfect Orb of Augmentation, Perfect Orb of Transmutation | 표시 | 숨김 |
| 룬·소울코어 C/D/E·저가 공급, 에센스 C/D, 촉매 C, 액체 감정 C/D/E | 숨김 | 숨김 |

**hell_CT·hell_PT는 Exalted Orb와 Orb of Alchemy 두 품목을 중첩 수량·지역 레벨과 관계없이 항상 표시합니다.** 이 표시 예외 자체로 색상·음원을 새로 승격하지 않으며 기존 NeverSink 분류를 따릅니다. 검증 단가 1 Divine 이상이면 기존 S+ 강조·0161.wav가 먼저 적용됩니다. normal·hard의 기존 정책과 다른 하위 오브·파편 숨김은 유지합니다.

일반 화폐는 원본 S/A/B를 남기고 C/D/E·공급 목록을 숨깁니다. hard는 그 목록 중 **Greater로 시작하는 제작 오브를 예외로 남기며**, 두 hell은 위의 Perfect 진화·확장 오브도 숨깁니다. 이 재료 조건 자체는 서판·경로석·퀘스트·피나클 열쇠·금화를 통째로 숨기지 않습니다. CT의 고급 S/A/B 재료·미등록 아이템 경고는 유지하며 PT에는 추가 허용 분류가 적용됩니다.

**이 기준은 아이템 종류와 NeverSink 고정 등급에 따른 제한이며 Greater Exalted Orb의 실제 시세 이상이라는 뜻은 아닙니다.** 현재 등록 범위와 분류별 품목 수는 아래 시세 데이터 절과 생성 보고서의 MappingCounts에서 확인합니다. 검증 단가 **1 Divine 이상인 S+는 재료 숨김보다 먼저 표시하고 0161.wav**를 사용합니다. 그 아래 0.1·0.01 Divine 표시 승격은 normal·hard·CT의 재료 숨김을 우회하지 않습니다. PT에서는 검증된 개당 1 Chaos 이상 교환 가치 보호가 재료 숨김보다 먼저 적용됩니다. 육성 예외도 이 이름 목록을 다시 표시하지 못합니다.

## hell_CT의 기존 엔드게임 수집 조건

아래는 **tw_hell_CT의 수집 조건**입니다. tw_hell_PT는 [별도 허용 분류](HELL-MODES.ko.md)만 표시합니다. 이 장비·고유 엄격화는 tw-normal·tw-hard에 적용하지 않습니다. 미감정 등급과 아이템 레벨을 함께 검사해 일반 장비를 선별합니다.

| 대상 | 3단계 기준 |
| --- | --- |
| 일반·마법·희귀 무기·방어구 | 무기·방어구 24개 클래스. 미감정 + 등급 2 이상 + 아이템 레벨 82 이상을 모두 충족해야 표시. 앞쪽 특수 보호·75레벨 장갑 예외는 유지 |
| 비고유 반지·목걸이·주얼 | 아이템 레벨 80 이상 표시. 감정 여부·미감정 등급 조건 없음. 앞쪽 특수 보호는 유지 |
| 비고유 허리띠 | 미감정 + 등급 4 이상 + 아이템 레벨 82 이상을 모두 충족해야 표시. 앞쪽 특수 베이스·특수 상태 보호는 유지 |
| 기회의 오브용 베이스 | 일반·비타락·비복제 Heavy Belt·Utility Belt·Silver Charm을 원본 chancing 조건으로 표시. 허리띠의 등급 4·아이템 레벨 82 조건보다 우선 |
| 일반 고유 | 아이템 레벨 81 이상 반지·목걸이·허리띠는 C등급도 표시. 그 밖의 C/hideable 목록은 숨기고 상위 등급·T3/B·다중 고유 베이스·특출난 상태·미등록 경고 보호 |
| 룬·소울코어 | 원본 C/D/E·저가 공급 목록 숨김. S/A/B와 미등록 경고는 유지 |
| 에센스 | 원본 C/D/E 목록 숨김. S/A/B와 미등록 경고는 유지 |
| 기타 재료 | 원본 C등급 촉매·C/D등급 액체 감정의 정확한 이름 목록 숨김. 일반 화폐는 위 별도 제한 적용, 징조 전체 숨김은 없음 |
| 시련 열쇠 | 새겨진 결정(Inscribed Ultimatum)·진 바리야(Djinn Barya)의 정확한 두 이름을 모든 아이템 레벨·희귀도에서 숨김 |
| 미가공 스킬·정신력 젬 | Uncut Skill Gem·Uncut Spirit Gem의 GemLevel 19 미만 숨김. 19 이상은 원본 표시·스타일·음원 유지 |

**hell_CT의 일반·마법·희귀 무기·방어구 24개 클래스는 ItemLevel 82 이상·Identified False·UnidentifiedItemTier 2 이상을 모두 충족해야 표시합니다.** 앞쪽 특수 베이스·특수 상태 보호와 아이템 레벨 75 장갑 A급 예외는 기본 수집 조건 밖에서도 표시될 수 있습니다.

**hell_CT의 비고유 반지(Rings)·목걸이(Amulets)·주얼(Jewels)은 아이템 레벨 80 이상이면 표시하며 감정 여부·미감정 등급 조건을 사용하지 않습니다.** 고유에는 이 80레벨 조건을 추가하지 않습니다. 고유 반지·목걸이·허리띠는 기존 81 이상 보호(C등급 포함)를 유지하고, 고유 주얼은 레벨 제한 없이 기존 고유 선별 규칙을 따릅니다. 이 변경은 normal·hard에 적용하지 않으며 표시 조건은 실제 판매가를 보장하지 않습니다.

**hell_CT의 일반적인 비고유 허리띠(Belts)는 Identified False·UnidentifiedItemTier 4 이상·ItemLevel 82 이상을 모두 충족해야 표시합니다.** 기회의 오브용 일반·비타락·비복제 Heavy Belt·Utility Belt는 이 제한의 보호 예외입니다. 기존 고유 허리띠 선별과 81 이상 보호는 유지합니다.

위 고유 보호 대상 밖에서는 기존 고유 반지 제작법·타락 고유 표시도 조정해 저가 C등급이 우회 표시되지 않도록 합니다. 고가 고유와 같은 베이스를 공유하는 종류는 보호합니다. 범위 숨김과 장비 조건은 화폐·피나클 열쇠·서판·경로석·퀘스트·젬·주얼·금화를 통째로 숨기는 조건이 아닙니다.

시련 열쇠 숨김은 앞쪽의 보상 표시·소리 규칙보다 먼저 적용하며 normal·hard에는 추가하지 않습니다. 이름이 다른 Test of Cunning/Strength/Time/Will Barya 4종은 이 숨김에서 제외합니다.

미가공 젬 조건은 **tw_hell_CT만 젬 레벨(GemLevel) 19 이상**으로 제한하며 아이템 레벨(ItemLevel)을 사용하지 않습니다. tw-normal·tw-hard의 젬 표시와 미가공 보조 젬(Uncut Support Gem)은 변경하지 않습니다.

S+ 가격 규칙은 품목 숨김보다 먼저 적용합니다. **현재 시세 검증은 등록된 품목을 대상으로 하며, 일반 룬·소울코어·에센스·선정 재료의 숨김은 NeverSink 고정 등급 목록 기준입니다.** 심연 응시·사원 Thesis·균열 촉매·환영 액체 감정 등 명시적으로 등록한 품목은 S+ 가격 검증 대상이지만, 미등록 재료 전체의 실제 가격을 매시간 판정해 저가임을 보장하지 않습니다. 미감정 등급도 실제 판매가를 보장하지 않습니다.

## 네 필터 공통 심연 표시

**abyss-items.json의 정확한 품목명·클래스 26종**을 심연 대상으로 사용합니다. 뼈 재료 12종, 심연 징조 8종, 응시 4종, 거래용 Kulemak's Invitation, Abyss Tablet입니다. 기존 조건으로 표시되는 심연 아이템은 네 필터 모두 **초록 글씨 0 255 0 255·초록 테두리 0 255 0 255·노랑 배경 255 255 0 255**를 사용합니다. 기존 하위 재료 숨김은 유지하므로 색상을 바꾸기 위해 숨긴 품목을 다시 표시하지 않습니다.

**검증된 개당 가격이 1 Divine 이상일 때만 심연 기본색보다 S+를 우선**해 빨간 글씨·빨간 테두리·흰 배경·빨간 빛기둥과 0161.wav를 적용합니다. 원본 S등급만으로 이 가격을 확정하지 않습니다. 1 Divine 미만이거나 유효 가격이 없는 심연 품목은 심연 기본색을 사용하며 0.1·0.01 Divine 가격 승격으로 주황색 등으로 바꾸지 않습니다. 이 가격 예외 밖에서는 기존 음원 분류와 빛기둥·아이콘을 유지하고 글씨·테두리·배경만 바꿉니다. 거울·히네코라의 777.wav는 그대로입니다.

혼합 원본 규칙에서 해당 심연 품목의 하위 집합만 복제해 기존 표시 조건·순서·숨김·음원을 보존합니다. Abyssal Signet 같은 일반 장비나 단순히 심연에서 떨어진 모든 장비를 심연 전용 품목으로 판별하는 기능은 없습니다. 동명 Kulemak's Invitation의 Quest Items 변형은 가격·심연 색상 대상에서 제외합니다.

Preserved Vertebrae는 고정 NeverSink 원본에는 없지만 개별 데이터 페이지에서 확인해 명시적으로 추가한 품목입니다. 각 26종의 데이터 출처는 abyss-items.json의 source에 기록했습니다. [심연 품목 자료](https://poe2db.tw/us/Abyss)

## 표시 기준

| 단계 | 글씨 | 테두리 | 배경 |
| --- | --- | --- | --- |
| **S+·S** | **빨강** | **빨강** | **흰색** |
| **A** | **주황색** | **주황색** | **흰색** |
| **B 이하** | NeverSink 기본값 | NeverSink 기본값 | NeverSink 기본값 |
| **심연 기본색** | **초록색** | **초록색** | **노랑색** |

네 필터의 A급은 **주황 글씨·주황 테두리(RGB 255 165 0)·흰 배경(RGB 255 255 255)**을 공통으로 사용합니다. A급 기본 음원 0103.wav와 기존 음원 우선순위는 유지합니다.

검증 대상 화폐·조각·심연·균열·사원·의식·환영·탐험·영혼 핵·우상·룬·혈통 젬 품목의 개당 가치가 **1 Divine 이상이면 네 필터 모두 S+**로 강조합니다. 심연은 위의 별도 색상 규칙을 적용하며 원본 S라도 가격 미검증 상태에서는 심연 기본색입니다. 표시되는 일반 고유의 음원 예외를 제외하면 그 밖의 C급 이하에는 개인 음원·테두리·강조를 추가하지 않습니다. 장비·고유는 normal·hard의 원본 정책, CT의 수집 조건, PT의 허용 분류를 각각 따릅니다. 남긴 일반 고유의 시각 표시는 원본 등급을 유지하고 음원은 0103.wav를 사용합니다. 심연 서판의 색상, 특출난 드롭·고유 서판의 지정 음원은 별도 예외를 따릅니다. 세부 기준은 [DISPLAY-POLICY.ko.md](DISPLAY-POLICY.ko.md)에 있습니다.

## 지정 음원과 적용 순서

가치 단위는 **Divine Orb 1개**입니다. 같은 아이템이 여러 조건에 해당하면 위쪽 소리를 우선합니다.

| 우선순위 | 대상 | 파일 |
| --- | --- | --- |
| 1 | 칼란드라의 거울·히네코라의 머리카락 (Hinekora's Lock) | **777.wav** |
| 2 | S+: Divine 자체·검증 대상 화폐·조각·심연·균열·사원·의식·환영·탐험·영혼 핵·우상·룬·혈통 젬 품목의 **개당 가치 ≥1 Divine** | **0161.wav** |
| 3 | 특출난 장비·특수 고유·특수 경로석/T16·미등록 아이템 경고 | **0397.wav** |
| 4 | 카오스 오브 | **0090.wav** |
| 5 | 알려진 서판(고유 포함)·일반 경로석 | **0398.wav** |
| 6 | 앞선 조건에 속하지 않는 표시 대상 A·B급·일반 고유 | **0103.wav** |
| — | 일반 고유를 제외한 C급 이하 | NeverSink 기본 알림 |

금화는 이 사용자 등급에 넣지 않습니다. tw-normal은 원본 알림 정책을 유지하고 tw-hard·tw_hell_CT·tw_hell_PT는 별도 골드 숨김을 적용합니다. 숨긴 아이템에는 소리를 새로 추가하지 않습니다. 서판과 원본 규칙을 공유하는 **Sacred Bloom**은 서판 음원으로 잘못 분류하지 않습니다. Continue 장식 규칙에서는 소리를 정하지 않습니다.

**원본 S등급이어도 가격이 1 Divine 이상이라는 보장은 아닙니다.** 가격으로 S+가 된 화폐도 0161.wav를 유지합니다. 카오스 단가가 1 Divine 이상이면 가격 규칙이 우선하고, 거울·히네코라는 가격과 관계없이 777.wav를 유지합니다. 특출난 드롭의 0397.wav는 일반 등급 소리보다 우선합니다.

### 음원 파일 교체와 켜기/끄기

지정한 Drive 음원 7개를 내려받아 PCM WAV를 확인했으며, **현재 활성 음원은 6개이고 customSounds는 true입니다.** C급 이하용 **0011.wav는 설정과 생성 결과에서 제외**했습니다. 오디오 바이트는 재가공하지 않았으며 Linux에서도 경로가 일치하도록 확장자만 .WAV에서 **.wav**로 통일했습니다.

음원은 **assets/sounds**에서 관리하고, 결과에는 **sounds/파일명**으로 복사합니다. Drive 주소를 게임에서 직접 재생하지 않습니다. 이후 음원을 바꿀 때도 실제 파일을 확인해 배치한 다음에만 customSounds를 켭니다. 수집되지 않은 파일을 예전 대체음으로 바꿔 완료했다고 처리하지 않습니다. 고유 서판도 0398.wav 대상이지만 특출난 예외에 해당하면 0397.wav가 먼저 적용됩니다.

~~~json
"customSounds": true,
"sounds": {
  "value": "0161.wav",
  "chaos": "0090.wav",
  "maps": "0398.wav",
  "exceptional": "0397.wav",
  "pinnacle": "777.wav",
  "ab": "0103.wav"
}
~~~

위 설정은 지정 음원 6개를 사용합니다. 생성 결과의 활성 여부는 **config.json과 last-update.json**에서 확인합니다. customSounds를 false로 돌리면 활성 커스텀 음원 참조 없이 PoE2 기본 알림을 사용하고 WAV를 ZIP에 넣지 않습니다. 저장소에 남은 0011.wav와 이전 구분용 대체음 3개는 사용하지 않습니다.

음원 파일 이름을 바꾸면 sounds 설정도 함께 바꾸고 새 결과를 생성합니다. 같은 이름의 정상 WAV로 교체하면 경로를 유지할 수 있습니다. 확장자만 바꿔 형식을 변환하지 마세요. 게임 폴더의 음원은 별도 복사본이므로 새 ZIP의 sounds도 복사해야 합니다.

네 필터는 **동일한 sounds/*.wav 경로와 음원 6개**를 공유합니다. 같은 PC 필터 폴더에서 normal·hard·hell_CT·hell_PT를 전환할 때 음원을 다시 설치할 필요가 없습니다. WAV 자체를 교체했을 때만 해당 파일을 갱신합니다. 숨긴 아이템에는 알림을 새로 추가하지 않습니다.

생성 소스는 기본 알림 뒤, 블록 마지막에 커스텀 알림을 배치합니다. CustomAlertSoundOptional은 파일이 없으면 기본 알림을 유지하지만 손상되었거나 지원하지 않는 인코딩의 재생을 보장하지는 않습니다. 빛기둥·아이콘은 게임 내장 효과이며 외부 영상·이미지·파티클을 불러오지 않습니다. [공식 소리 문법](https://poe.kakaogames.com/item-filter/about)

## 시세 데이터와 실패 처리

[PoE2DB 화폐교환 목록](https://poe2db.tw/us/Currency_Exchange)은 분류·품목명·거래 식별자를 대조하는 자료입니다. DB 화면의 숫자를 시세로 사용하지 않으며 실제 가격은 아래 공식 시간별 체결 집계로 검증합니다.

가격 검증 매핑은 **일반 화폐·빛바랜 위기 조각 29종 + 심연 26종 + 콘텐츠 657종 = 712종**입니다. 1.0에서 삭제된 시야 룬 3종과 혼돈 징조 4종을 빼고, Rune of Liberation 이름과 정복자 화폐·세비라 인장 21종을 반영했습니다. 검증된 거래용 메타데이터와 실제 필터 클래스를 사용합니다. 거래 ID가 확인되는 대로 Bloodstone of Sevira도 검증 대상에 추가할 수 있습니다. [정식 출시 필터 정보](https://pathofexile2.com/news/1420) · [화폐교환 목록](https://poe2db.tw/us/Currency_Exchange)

| 등록 분류 | 품목 수 | 범위 예시 |
| --- | ---: | --- |
| 균열 | 31 | 균열 화폐·촉매·조각·전용 소모품 |
| 심연 | 26 | 뼈 재료·징조·응시·거래용 초대장·서판 |
| 환영 | 31 | 액체 감정·Simulacrum·전용 열쇠·서판 |
| 에센스 | 81 | 단계별·타락 에센스 |
| 화폐 | 38 | 기존 일반 화폐 28종·추가 제작/품질/파편 등 10종 |
| 사원 | 20 | 사원 제작 화폐·Thesis·서판·Vaal Siphoner |
| 조각 | 22 | 추가 피나클·지도·금고 열쇠 등 21종·기존 빛바랜 위기 조각 |
| 의식 | 37 | 징조·An Audience with the King·Sacred Bloom·서판 |
| 영혼 핵 | 47 | 등록 영혼 핵 |
| 우상 | 35 | 일반 우상·Carved 계열 |
| 미가공 젬 | 42 | 스킬 1~20·정신력 4~20·보조 1~5레벨 |
| 탐험 | 74 | 전용 제작 화폐·합금·Flux·룬·서판·일지 |
| 혈통 젬 | 77 | 화폐교환 목록에서 확인한 혈통 보조 젬 |
| 룬 | 130 | 등록 룬·Perfect·Emergent 계열 |
| 정복자 | 21 | 제작 화폐 18종, 세비라 피나클 인장 3종 |

표의 화폐 38종은 currency-map 일반 화폐 28종과 콘텐츠 currency 10종의 합계이며, 조각 22종은 콘텐츠 fragments 21종과 기존 빛바랜 위기 조각의 합계입니다. 보고서의 MappingCounts.Content는 JSON의 등록 분류별 수를 사용합니다.

탐험과 룬에 겹치는 품목 14종은 탐험 분류에 한 번만 집계합니다. 혈통 젬은 **Support Gems** 클래스이며 미가공 젬의 **Uncut Skill Gems·Uncut Spirit Gems·Uncut Support Gems** 세 클래스와 별개입니다. 미가공 젬 42종은 레벨별 거래 식별자와 gem_level을 등록하며, 필터에는 부분 BaseType과 정확한 GemLevel을 함께 출력해 다른 젬 레벨의 가격이 번지지 않게 합니다. hell_CT의 기본 미가공 스킬·정신력 젬 레벨 19 조건은 유지합니다.

**등록 콘텐츠는 검증된 개당 단가가 1 Divine 이상일 때만 네 필터·모든 지역에서 S+·빨간 글씨/테두리·흰 배경·0161.wav를 적용하며, 하위 재료 숨김과 PT 선별보다 먼저 표시합니다.** 1 Divine 미만에는 S+를 추가하지 않습니다. PT의 검증 개당 1 Chaos 이상 품목은 별도 표시 보호를 적용하며, 그 밖의 품목은 각 필터의 표시·숨김·음원을 따릅니다. 품목명·클래스·거래 메타데이터의 정확한 조합만 허용하고 시세 매핑에서 퀘스트용 메타데이터를 제외합니다. Sacred Bloom은 의식의 Map Fragments 품목으로 평가하며 서판으로 분류하지 않습니다.

무기·방어구와 고유 주얼·반지·목걸이·허리띠는 경제 매핑에 추가하지 않습니다. 이들은 기존 NeverSink 기반 장비·고유 선별을 따르며, 표시되는 일반 고유는 0103.wav·원본이 판별한 특출난 드롭은 0397.wav를 사용합니다.

혈통 젬은 기본 종류 ID의 시간별 실체결가로 평가하며, 옵션·타락 상태별 개별 감정은 지원하지 않습니다.

등록 품목 모두의 가격이 매번 산출된다는 뜻은 아닙니다. 거래 자료가 없거나 수량·시간·안정성 검증이 부족하면 해당 가격을 채택하지 않습니다. Abyss Tablet은 확인한 거래 집계에 관측이 없어 심연 기본색으로 남을 수 있습니다. 실제 채택 품목은 보고서의 AcceptedPrices를 확인합니다. 미등록 아이템을 자동으로 가격 평가 대상에 추가하지 않으며 장비·룬·소울코어·에센스·고유 전체의 정확한 판매가를 평가하지 않습니다. 감정 전 옵션이나 같은 베이스의 고유 정체를 판별해 모든 고가 드롭을 찾아낸다는 뜻은 아닙니다.

빛바랜 위기 조각은 일반 화폐와 다른 **Pinnacle Keys** 클래스이며 거래 식별자는 **Metadata/Items/Pinnacle/BurningMonolithKey2**입니다. 동명의 퀘스트 아이템(Quest Items)은 가격 규칙에서 제외합니다. [아이템 자료](https://poe2db.tw/us/Faded_Crisis_Fragment)

공식 공개 주소 https://web.poecdn.com/api/currency-exchange/poe2/ 의 완료된 최근 3개 UTC 시간을 조회합니다. 전체 등록 품목이 같은 집계를 사용하므로 시세 알고리즘과 실행당 최대 3회 요청은 그대로입니다. 진행 중인 시간의 주문장·호가는 제공되지 않습니다. PoE 로그인·OAuth·POESESSID는 요구하지 않습니다. [공식 Currency Exchange 문서](https://www.pathofexile.com/developer/docs/reference#currencyexchange)

PT는 같은 리그·같은 시간·같은 거래 경로의 `ChaosPerItem`도 별도로 검증해 개당 1 Chaos 하한과 비교합니다. 집계 Divine 가격을 집계 Chaos 가격으로 단순히 나누지 않습니다. 원본의 정확한 품목 분류가 있으면 색상·음원을 재사용하고, 없으면 NeverSink 화폐 B 표시와 0103.wav를 사용합니다. 심연 기본색·서판 0398.wav·S+ 0161.wav 등 지정 예외는 유지합니다. 유효한 Chaos 환산 경로나 표본이 부족하면 보호 가격을 추정하지 않고 PT 기본 선별을 유지합니다.

volume_traded는 거래 건수가 아닌 아이템 수량입니다. **Divine 직접 거래·Chaos 경유·Exalted 경유**를 각각 개당 Divine 가격으로 환산합니다. 환산에는 같은 리그·같은 시간의 Divine 환율만 사용하며 Chaos 수량과 Divine 수량을 그대로 비교하지 않습니다.

**각 경로를 독립적으로 검증**합니다. 경로마다 최소 2개 완료 시간의 관측, 합산 대상 아이템 수량 10개, 합산 1 Divine 상당 거래 규모가 필요하며 시간별 단가의 최대/최소가 3배를 넘으면 그 경로를 제외합니다. 경로별로 대상 아이템 수량을 가중해 단가를 구한 뒤 **통과한 경로 중 가장 높은 Divine 단가**를 채택합니다. 시간마다 유리한 경로만 섞거나 서로 다른 경로의 수량을 중복 합산하지 않습니다.

예를 들어 직접 거래가 1 Divine, Chaos 경유 환산이 1.2 Divine이고 두 경로가 모두 검증을 통과했다면 **1.2 Divine**을 채택해 S+·0161.wav를 적용합니다. 이는 계산 예시이며 현재 시세가 아닙니다. 완료된 시간별 체결 집계에 기반한 추정치이므로 즉시 체결 가능한 현재 호가와 다를 수 있습니다.

기존 currency-map.json의 재료 제한으로 숨기지 않은 일반 화폐는 원본 S/A/B를 최소 표시 단계로 유지하며 개당 1 Divine 이상 S+·0.1 이상 A·0.01 이상 B로 필요한 승격만 추가합니다. 등록 콘텐츠는 1 Divine 이상에서 S+로 승격하며, PT는 그 미만이라도 검증 개당 1 Chaos 이상이면 먼저 표시합니다. 가격 때문에 숨김을 추가하지 않습니다. hard·hell_CT의 고정 화폐·재료 제한과 장비 구간·3단계 품목별 숨김은 별도 사용자 정책이며 S+가 우선합니다.

HTTP 오류·429·리그 불일치·구조 변경·유효 가격 부족은 실패로 처리합니다. 오프라인 기본 결과로 몰래 전환하지 않고 성공한 온라인 실행만 새 Artifact를 만듭니다. 기존 결과는 마지막 성공 당시의 시세이며 보관 기간이 지나면 다시 성공한 실행이 필요합니다. **last-update.json**에서 리그·자료 시간·계산 방식·채택 가격을 확인하세요. **MappingCounts**는 분류별 등록 품목 수를, **AcceptedPrices**는 이번 실행에서 검증을 통과한 가격을 보여 줍니다. **CandidatePrices**는 경로별 검증 후보와 Divine 단가, **Routes**는 채택한 Divine 경로를, 가격에 포함된 **ChaosPerItem·ChaosRoutes**는 검증한 Chaos 단가와 경로를 기록합니다.

## 공식 홈페이지에 등록하기

생성 ZIP의 **website-sources 폴더에서 원하는 TXT 파일**을 텍스트 편집기로 열고 **Ctrl+A → Ctrl+C**로 전체 내용을 복사해 공식 사이트의 필터 생성·편집 페이지 코드 칸에 붙여넣습니다. TXT는 해당 완성 .filter와 동일한 전체 소스이며 매 생성마다 함께 갱신됩니다. 게임은 **Path of Exile 2**로 선택하고 저장 전에 유효성 검사를 켭니다. src의 .mjs 생성기나 config.json을 붙여넣지 않습니다.

| 등록 이름 예시 | website-sources 안의 전체 소스 |
| --- | --- |
| tw-normal | tw-normal.filter.txt |
| tw-hard | tw-hard.filter.txt |
| tw_hell_CT | tw_hell_CT.filter.txt |
| tw_hell_PT | tw_hell_PT.filter.txt |

네 파일을 각각 등록할 수 있습니다. 기존 hell 필터를 CT 소스로 편집해 저장하면 같은 필터 ID와 팔로우를 유지할 수 있습니다. 이름은 tw_hell_CT로 정리하고 PT는 별도 필터로 생성해 tw_hell_PT 전체 TXT를 넣습니다. 게임에서 다시 불러와 적용합니다. 공개 체크는 다른 사람이 보기·팔로우·복사하도록 허용하는 설정입니다.

온라인 필터에도 커스텀 음원은 별도 설치가 필요합니다. Google Drive는 배포·미리듣기에 사용하고 게임에서는 기존 sounds 파일 경로를 사용합니다. **GitHub의 매시간 생성은 공식 계정 필터 자동 게시가 아닙니다.** 수동 등록 방식에서는 새 소스를 해당 필터에 다시 저장해야 합니다. [공식 필터 API](https://www.pathofexile.com/developer/docs/reference#account-item_filters), [공식 소리 문법](https://www.pathofexile.com/item-filter/about)

## 구성과 유지보수

| 위치 | 역할 |
| --- | --- |
| .github/workflows/update-filters.yml | 검사·온라인 생성·결과 ZIP 보관 |
| src/filter.mjs | 표시·레벨 구간·음원 우선순위 |
| src/economy.mjs | 공식 자료 검증과 Divine 기준 단가 |
| src/update.mjs | 원본 무결성 검사와 결과 생성 |
| config.json, currency-map.json | 리그·구간·음원 설정과 화폐 매핑 |
| abyss-items.json | 심연 26종의 정확한 분류·거래 식별자·데이터 출처 |
| league-items.json | 콘텐츠별 품목의 정확한 분류·거래 식별자·젬 레벨 조건·데이터 출처 |
| upstream | 고정 NeverSink 원본 2종 |
| assets/sounds | 활성 지정 음원 6개와 사용하지 않는 이전 파일 |
| test | 게임 외부 자동 검사 |
| dist | 필터 4종·보고서·활성화한 음원·website-sources의 등록용 TXT |

원본을 NeverSink PoE2 **1.0.1a**, 커밋 **8d52bb0f8c2134739cc06bf99bd8d16dda0f1941**에 고정했습니다. PoE2 1.0.0c에서 이름이 바뀐 재련 화폐는 **Sanguar Resin**, **Sanguar Thread**, **Sanguar Oil**로 표시하고 기존 거래 식별자로 시세를 조회합니다. 생성기가 원본 두 파일의 SHA-256을 확인합니다. 원본과 함께 MIT 라이선스와 크레딧을 배포합니다. [공식 1.0.0c 패치](https://pathofexile2.com/community/post/12865) · [NeverSink 1.0.1a 릴리스](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2/releases/tag/1.0.1a) · [MIT 라이선스](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2/blob/1.0.1a/LICENSE)

새 리그는 정확한 league로 바꿉니다. 0.5 계열 이후 큰 패치에서 새 아이템·조건·이름이 바뀌면 원본과 매핑도 따로 검토해야 합니다. 시세 갱신만으로 문법과 아이템 목록이 최신화되지는 않습니다. 원격 생성의 성공 여부는 Actions 실행 기록으로 확인합니다.

로컬 확인이 필요할 때만 Node.js 24 이상으로 실행할 수 있습니다. 일반 설치·갱신에는 필요하지 않습니다.

~~~text
node --test
node src/update.mjs --offline
node src/update.mjs
~~~

--offline은 마지막 시세 유지 모드가 아니라 가격 규칙 없는 기본 결과 생성입니다. 온라인 실패 때 자동 전환하지 않습니다. 생성 .filter의 직접 수정은 다음 생성에서 유지되지 않으므로 지속할 설정은 저장소 원본에서 수정하세요.

생략한 범위: 착용 요구 레벨·전체 아이템 가격 판정·게임 입력/재로드 자동화·원본 자동 버전 전환.
미확인·위험: 실제 게임의 로드·음원 재생, 시세 지연·표본 부족·향후 패치 호환성.
