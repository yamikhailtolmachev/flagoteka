# Источники изображений и данных

С версии 1.4.1 все 250 флагов (основные и дополнительные) берутся из Flagpedia / FlagCDN: https://flagpedia.net/download/vector. Источник заявляет, что SVG основаны на Wikimedia Commons и находятся в общественном достоянии (Public Domain). В исходном `flags.js` указаны адреса SVG; `build.py` скачивает пакет https://flagcdn.com/svg.zip и встраивает все 250 изображений в `dist/flags.js`. Государственные символы могут регулироваться местным законодательством. Независимая проверка каждой иллюстрации не проводилась.

- Названия и коды: ISO 3166 / Unicode CLDR: https://cldr.unicode.org/; https://www.iso.org/iso-3166-country-codes.html. Деление на регионы условное.
- Worldflags и Google Noto Emoji использовались или могли использоваться в прежних версиях; в 1.4.1 старый набор изображений заменён. Файл Apache-2.0.txt сохранён для совместимости и истории проекта.

Иконка приложения — оригинальная геометрическая иллюстрация. Лицензия на собственный код проекта не назначена автоматически.

## Справочник и контуры (1.4.0)

- CountryInfo 0.1.2 (Porimol Chandro), MIT — исходные телефонные коды и часть геометрий; текст лицензии: `CountryInfo-LICENSE.txt`. https://github.com/porimol/countryinfo
- Natural Earth (public domain) — упрощённые контуры из локального набора 1:110m и при сборке из Admin 0 Map Units 1:10m. https://www.naturalearthdata.com/about/terms-of-use/ и https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_map_units.geojson
- Столицы на русском языке составлены вручную, отдельные исключения уточнены: Экваториальная Гвинея (указ от 02.01.2026) https://www.guineaecuatorialpress.com/index.php/noticias/decreto_ley_por_el_que_se_declara_la_ciudad_de_la_paz_djibloho_capital_de_la_republica_de_guinea_ecuatorial ; Индонезия (решения Конституционного суда 2026 года) https://en.mkri.id/news/details/2026-06-17/Court_Declares_Petition_to_Review_DKJ_Law_Legally_Unfounded .
- Справочные источники: IANA https://www.iana.org/domains/root/db и ITU https://www.itu.int/ITU-T/inr/nnp/ . Указаны основные домены и телефонные префиксы; список не исчерпывающий. Данные каждой из 250 записей не прошли независимую поэлементную проверку.
- Географическая классификация учебная: материки и части света различаются; для островов и трансконтинентальных территорий указаны пояснения. Схематичные контуры не предназначены для определения границ и не отражают позицию по политическому статусу территорий. Локальный комплект содержит 178 контуров; при сборке используется более подробная карта. Если точного контура нет, приложение сообщает об этом.

## Границы России и Украины (1.4.3)

- Natural Earth, общественное достояние: Admin 0 Countries (Ukraine POV) и Admin 1 States/Provinces, масштаб 1:10m. https://www.naturalearthdata.com/about/disputed-boundaries-policy/ . Резервные контуры — CountryInfo (MIT), старый схематичный набор с Крымом в границах Украины.
- Картографическое представление по территориальным претензиям РФ: Крым, Севастополь, Донецкая, Луганская, Запорожская и Херсонская области целиком в административных границах. Это не карта фактического контроля. Международно признанный статус: резолюции ГА ООН 68/262 и ES-11/4 (https://mandates.un.org/mandate/A/RES/ES-11/4).
