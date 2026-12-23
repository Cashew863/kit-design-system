# Поиск компонента по задаче

Основа: [машиночитаемый каталог](catalog.json). Каждый контракт содержит точные идентификаторы наборов, определения свойств и все существующие комбинации, размеры и доступные данные о стилях. Полные слои выбранного варианта возвращает CLI `select`.

| Задача | Группа / контракт |
| --- | --- |
| Действие | [Button](contracts/button.json) |
| Фильтры, выбор и удаление | [Chips](contracts/chips.json) |
| Короткие метки | [Badges](contracts/badges.json) |
| Radio, checkbox, toggle | [Switches](contracts/switches.json) |
| Однострочное поле | [Inputs](contracts/inputs.json) |
| Длинный текст | [TextArea](contracts/textarea.json) |
| Выбор одного варианта | [Select](contracts/select.json) |
| Выпадающее меню | [Dropdown](contracts/dropdown.json) |
| Множественный выбор | [MultiSelect](contracts/multiselect.json) |
| Перетащить файл | [Drag&Drop](contracts/dragdrop.json) |
| Выбрать файл | [Uploader](contracts/uploader.json) |
| Ввод числа | [Number](contracts/number.json) |

## Примеры компоновки (рекомендации, не готовые Figma-наборы)
- Форма: Inputs, Select, TextArea, контролы Switches и Button.
- Фильтрация: Chips, Select, MultiSelect, действие Button.
- Загрузка файла: Drag&Drop либо Uploader, метка Badges, Button.
- Простое меню: Dropdown item/panel; отдельный элемент доступен в исходных наборах.

Если в каталоге нет нужного компонента (например, таблицы или модального окна), обозначьте это как новую композицию на основе КИТ, а не как уже существующий компонент.

[Источник токенов](foundations.json) · [Каталог иконок](icons.json) · [Веб-документация](https://cashew863.github.io/kit-design-system/)
