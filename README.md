# PulseSync UIKit

Библиотека UI-компонентов для экосистемы PulseSync. React-компоненты с SCSS-модулями, дизайн-токенами и анимациями.

## Установка

```bash
npm install @pulsesync/uikit
```

Библиотека объявляет `react`, `react-dom`, `framer-motion`, `react-is` и `recharts` как peer-зависимости.

## Использование

```tsx
import { Button } from '@pulsesync/uikit/actions'
import { AppShell, AppShellGrid, Typography } from '@pulsesync/uikit/layout'
import { NavigationRail, NavigationRailItem } from '@pulsesync/uikit/navigation'
import { ContentCard } from '@pulsesync/uikit/data-display'
import { Input } from '@pulsesync/uikit/inputs'
import '@pulsesync/uikit/styles'

function App() {
  return (
    <>
      <Button variant="primary">Кнопка</Button>
      <Input placeholder="Поле ввода" />
    </>
  )
}
```

## Entry points

- `@pulsesync/uikit/actions`
- `@pulsesync/uikit/layout`
- `@pulsesync/uikit/navigation`
- `@pulsesync/uikit/inputs`
- `@pulsesync/uikit/feedback`
- `@pulsesync/uikit/data-display`
- `@pulsesync/uikit/styles`

## Компоненты

| Компонент | Описание |
|-----------|----------|
| **Accordion** | Раскрывающиеся секции |
| **AppShell** | Desktop shell V4 с title bar, navigation rail и content area |
| **Avatar** | Аватар с группой и индикатором статуса |
| **Badge** | Бейджи и теги |
| **Button** | Кнопки: primary, secondary, ghost, outline |
| **Checkbox** | Нативный чекбокс с анимированным индикатором |
| **ContentCard** | Карточки V4: article/news и compact component row |
| **ColorPicker** | Выбор цвета |
| **ConfirmModal** | Модальное окно подтверждения |
| **Breadcrumbs** | Хлебные крошки |
| **DropdownMenu** | Вложенное выпадающее меню |
| **DropdownSelect** | Выбор одного значения из списка с описаниями, недоступными вариантами и навигацией с клавиатуры |
| **FilePicker** | Выбор файлов |
| **FilterButton** | Кнопка фильтра |
| **IconButton** | Кнопка-иконка |
| **Input** | Поле ввода |
| **NavigationRail** | Компактная вертикальная навигация V4 |
| **OptionPicker** | Выбор опций |
| **Pagination** | Пагинация |
| **PromptModal** | Модальное окно с вводом |
| **SearchBox** | Поле поиска |
| **Select** | Выпадающий список |
| **Skeleton** | Заглушка загрузки |
| **Slider** | Слайдер |
| **Tabs** | Вкладки |
| **TextInput** | contentEditable-поле |
| **TitleText** | Заголовок секции |
| **Toast** | Уведомления |
| **Toggle** | Переключатель |
| **Tooltip** | Всплывающая подсказка |
| **Typography** | Heading 1–5, body, caption и overline из шкалы V4 |
| **ViewToggle** | Переключатель вида |

Для вкладок заподлицо с панелью используйте `<TabList className="ps-tabs-flush">`.
Высоту ряда задаёт `--ps-tabs-control-height`. Для встроенного списка можно переопределить
`--ps-tabs-track-background`, а для равномерного распределения вкладок задать `--ps-tabs-item-flex: 1 1 0`.

Импортируйте `Checkbox` из `@pulsesync/uikit/inputs` и связывайте его с подписью через
`label` или `aria-labelledby`. Размеры рамки и заполнения задают `--ps-checkbox-size` и
`--ps-checkbox-fill-size`.

Для выбора одного значения используйте `DropdownSelect` из `@pulsesync/uikit/inputs`.
Передайте `value`, `onChange`, доступное имя через `aria-label` или `aria-labelledby`
и массив `options` с уникальными значениями `value` и подписями `label`.
У пункта могут быть описание `description`, иконка `icon` и признак недоступности `disabled`.
Иконка отображается слева от подписи в списке и в поле после выбора. До выбора можно
показать `placeholderIcon` рядом с `placeholder`. Поиск с клавиатуры использует текст `label`.
Стрелки перемещают фокус, Enter или пробел подтверждают выбор,
а Escape закрывает список без изменений.

## Дизайн-токены

Библиотека использует CSS-переменные из `tokens.css`. Их можно переопределить в своём приложении.

Размеры desktop shell и типографика V4 также доступны через `--ps-shell-*`,
`--ps-font-size-*`, `--ps-line-height-*` и `--ps-font-weight-*`.

## Разработка

Для сборки нужны Node.js 24 и Yarn Classic 1.22.22. Версия Yarn закреплена в `package.json`.

```bash
corepack enable
yarn install --frozen-lockfile
yarn build
```

Эти же команды выполняются в каждом PR. Сборка включает `tsc --noEmit` и Vite.
При изменении зависимостей обновите `yarn.lock` через `yarn install` и включите его в тот же PR.

[Подготовка релиза и настройка npm Trusted Publishing](./RELEASING.md)

## Лицензия

MIT
