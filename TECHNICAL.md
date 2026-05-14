# WeatherApp 技术文档

> 跨平台天气应用 | React Native + Expo + TypeScript  
> 仓库: https://github.com/Archer2027/WeatherApp

---

## 目录

1. [项目概述](#1-项目概述)
2. [技术栈](#2-技术栈)
3. [架构设计](#3-架构设计)
4. [目录结构](#4-目录结构)
5. [核心模块](#5-核心模块)
6. [数据流](#6-数据流)
7. [API 接口](#7-api-接口)
8. [类型定义](#8-类型定义)
9. [环境配置](#9-环境配置)
10. [构建与部署](#10-构建与部署)

---

## 1. 项目概述

WeatherApp 是一款支持 iOS / Android / Web 三端的天气应用。使用设备 GPS 自动定位，显示当前天气详情和 7 天预报，支持全球城市搜索。

### 功能清单

| 功能 | 说明 |
|------|------|
| GPS 自动定位 | 首次启动请求位置权限，获取本地天气 |
| 当前天气 | 温度、体感温度、湿度、风速、天气描述 |
| 7 天预报 | 水平滚动卡片，每日最高/最低温 |
| 城市搜索 | 模糊匹配全球城市，点击切换 |
| 下拉刷新 | 手动刷新当前天气数据 |
| 深色主题 | 全暗色 UI，低光环境下舒适阅读 |
| 跨平台 | 同一代码库，支持 iOS / Android / Web |

---

## 2. 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | React Native (Expo SDK) | 54 |
| 语言 | TypeScript | 5.x |
| 导航 | React Navigation (Native Stack) | 7.x |
| 状态管理 | React Context API | - |
| 定位 | expo-location | 18.x |
| UI 图标 | @expo/vector-icons (Ionicons) | 内置 |
| 天气数据 | Open-Meteo API | 免费 |
| 构建工具 | Expo CLI + Metro | - |

### 选型理由

**为什么选 Expo 而非裸 React Native？**
- Expo 提供开箱即用的原生模块（定位、权限），无需手动 link
- Expo Go 应用可直接扫码预览，无需安装 Xcode / Android Studio
- 云端构建（EAS Build）省去本地原生编译环境配置

**为什么选 Open-Meteo 而非 OpenWeatherMap？**
- 完全免费，无调用次数限制
- 无需注册 API Key，零配置
- WMO 天气码覆盖 48 种天气状态
- 支持 Geocoding API 城市搜索

**为什么选 React Context 而非 Redux / Zustand？**
- 全局状态仅 3 个字段，引入状态库属于过度工程
- 零额外依赖，减小包体积
- 两个页面间数据传递够用

---

## 3. 架构设计

### 分层架构

```
┌─────────────────────────────────────────────┐
│                 UI Layer                     │
│  ┌──────────────┐  ┌────────────────────┐   │
│  │ HomeScreen   │  │   SearchScreen     │   │
│  │              │  │                    │   │
│  │ WeatherIcon  │  │  FlatList<Result>  │   │
│  │ ForecastCards│  │                    │   │
│  └──────┬───────┘  └────────┬───────────┘   │
│         │                   │                │
│         └────────┬──────────┘                │
│                  ▼                           │
│  ┌───────────────────────────────────────┐   │
│  │         WeatherContext                │   │
│  │  current / daily / locationName      │   │
│  └───────────────┬───────────────────────┘   │
├──────────────────┼───────────────────────────┤
│            Service Layer                      │
│  ┌──────────────┴───────────────────────┐   │
│  │          weatherApi.ts               │   │
│  │  searchLocations()  fetchWeather()   │   │
│  └──────────────┬───────────────────────┘   │
├─────────────────┼────────────────────────────┤
│           External APIs                       │
│  ┌──────────────┴───────────────────────┐   │
│  │       Open-Meteo (免费)               │   │
│  │  /v1/search   /v1/forecast          │   │
│  └──────────────────────────────────────┘   │
│  ┌──────────────────────────────────────┐   │
│  │       expo-location (GPS)            │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

### 组件树

```
App
 └─ WeatherProvider (Context)
     └─ NavigationContainer
         └─ Stack.Navigator
             ├─ HomeScreen
             │   ├─ Header (locationName + searchButton)
             │   ├─ CurrentWeatherCard
             │   │   ├─ WeatherIcon
             │   │   ├─ Temperature (72px)
             │   │   ├─ Description
             │   │   └─ DetailsRow (humidity, wind)
             │   └─ ForecastScroll (horizontal)
             │       └─ ForecastCard[] × 7
             │           └─ WeatherIcon
             └─ SearchScreen
                 ├─ SearchBar (TextInput)
                 └─ FlatList
                     └─ ResultItem[]
```

---

## 4. 目录结构

```
WeatherApp/
├── App.tsx                              # 应用入口，导航配置
├── app.json                             # Expo 配置（权限、插件）
├── tsconfig.json                        # TypeScript 配置
├── package.json                         # 依赖声明
├── .gitignore                           # Git 忽略规则
│
├── assets/                              # 静态资源（图标、启动屏）
│   ├── icon.png
│   ├── splash-icon.png
│   ├── adaptive-icon.png
│   └── favicon.png
│
└── src/
    ├── types/
    │   ├── weather.ts                   # 天气数据类型 + WMO 码映射
    │   └── expo-vector-icons.d.ts       # 图标库类型声明
    │
    ├── services/
    │   ├── weatherApi.ts                # API 请求封装
    │   └── WeatherContext.tsx           # 全局状态 Context
    │
    ├── components/
    │   └── WeatherIcon.tsx              # 天气图标组件
    │
    └── screens/
        ├── HomeScreen.tsx               # 主屏：当前天气 + 预报
        └── SearchScreen.tsx             # 搜索屏：城市查询
```

---

## 5. 核心模块

### 5.1 天气码映射 (`src/types/weather.ts`)

使用 WMO（世界气象组织）标准天气码，覆盖 29 种天气状态：

| WMO 码 | 天气 | 图标 | 颜色 |
|--------|------|------|------|
| 0 | Clear sky | sunny-outline | #FFB300 |
| 1-2 | Partly cloudy | partly-sunny-outline | #FFB300 |
| 3 | Overcast | cloud-outline | #90A4AE |
| 45-48 | Fog | cloud-outline | #90A4AE |
| 51-55 | Drizzle | rainy-outline | #42A5F5 |
| 61-65 | Rain | rainy-outline / thunderstorm | #42A5F5 / #5C6BC0 |
| 66-67 | Freezing rain | snow-outline | #B3E5FC |
| 71-77 | Snow | snow-outline | #B3E5FC |
| 80-82 | Rain showers | rainy-outline / thunderstorm | #42A5F5 / #5C6BC0 |
| 85-86 | Snow showers | snow-outline | #B3E5FC |
| 95-99 | Thunderstorm | thunderstorm-outline | #5C6BC0 |

```typescript
export function getWeatherInfo(code: number): { description: string; icon: string }
```

### 5.2 API 服务 (`src/services/weatherApi.ts`)

**`searchLocations(query: string): Promise<LocationResult[]>`**

城市搜索。调用 Open-Meteo Geocoding API，返回最多 5 个匹配结果。

**`fetchWeather(lat: number, lon: number): Promise<{current, daily}>`**

获取天气数据。调用 Open-Meteo Forecast API，返回当前天气和 7 天预报。

请求参数：
```
current: temperature_2m, relative_humidity_2m, apparent_temperature, weather_code, wind_speed_10m
daily: temperature_2m_max, temperature_2m_min, weather_code
forecast_days: 7
timezone: auto
```

### 5.3 状态管理 (`src/services/WeatherContext.tsx`)

使用 React Context 管理全局天气状态：

```typescript
interface WeatherContextType {
  current: WeatherData | null;   // 当前天气
  daily: DailyForecast[];        // 7 天预报
  locationName: string;          // 位置名称
  loading: boolean;              // 加载状态
  error: string | null;          // 错误信息
  setWeather(c, d, name): void;  // 更新天气
  setLoading(v): void;           // 设置加载
  setError(e): void;             // 设置错误
}
```

### 5.4 天气图标组件 (`src/components/WeatherIcon.tsx`)

```typescript
interface Props {
  iconName: string;   // sunny | partly-sunny | cloud | rainy | thunderstorm | snow
  size?: number;      // 图标尺寸，默认 48
  label?: string;     // 底部文字标签
  temp?: string;      // 温度显示
}
```

每种图标映射到对应的 Ionicons 图标和颜色。

### 5.5 主屏 (`src/screens/HomeScreen.tsx`)

- `useEffect` 启动时调用 `getCurrentLocation()`
- 请求 `expo-location` 的前台定位权限
- `RefreshControl` 支持下拉刷新
- 当前天气卡片展示：大字体温度（72px）、天气图标（80px）、描述、体感温度、湿度、风速
- 7 天预报水平 `ScrollView`，每项显示日期、图标、最高/最低温
- 右上角搜索按钮跳转 `SearchScreen`

### 5.6 搜索屏 (`src/screens/SearchScreen.tsx`)

- `TextInput` 实时搜索（输入 ≥2 字符触发）
- 防抖未做显式 debounce，但结果异步加载，用户体验可接受
- `FlatList` 渲染搜索结果，点击调用 `fetchWeather` 并自动 `goBack()`
- 空状态提示 "No cities found"

---

## 6. 数据流

### 启动流程

```
App 启动
  │
  ▼
HomeScreen mounts → useEffect
  │
  ▼
Location.requestForegroundPermissionsAsync()
  │
  ├─ 拒绝 → setError("Location permission denied")
  │
  └─ 授权 → Location.getCurrentPositionAsync()
               │
               ▼
           fetchWeather(lat, lon)
               │
               ├─ 成功 → setWeather(data) → UI 渲染
               │
               └─ 失败 → setError(message)
```

### 搜索流程

```
用户点击 🔍 → navigate("Search")
  │
  ▼
输入城市名 (≥2 chars) → handleSearch(text)
  │
  ▼
searchLocations(text) → Geocoding API
  │
  ├─ 有结果 → FlatList 渲染
  │
  └─ 无结果 → "No cities found"
  │
  ▼
点击结果 → selectLocation(item)
  │
  ▼
fetchWeather(item.lat, item.lon) → setWeather() → goBack()
```

### 刷新流程

```
用户下拉 → RefreshControl.onRefresh
  │
  ▼
getCurrentLocation() → 重新获取 GPS → 重新请求天气 → 更新 UI
```

---

## 7. API 接口

### 7.1 Open-Meteo Geocoding API

**端点:** `https://geocoding-api.open-meteo.com/v1/search`

**请求参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| name | string | 城市名称（URL encoded） |
| count | number | 返回结果数量，固定 5 |
| language | string | 语言，固定 "en" |
| format | string | 响应格式，固定 "json" |

**响应示例:**
```json
{
  "results": [
    {
      "name": "Tokyo",
      "country": "Japan",
      "admin1": "Tokyo",
      "latitude": 35.6895,
      "longitude": 139.6917
    }
  ]
}
```

### 7.2 Open-Meteo Forecast API

**端点:** `https://api.open-meteo.com/v1/forecast`

**请求参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| latitude | number | 纬度 |
| longitude | number | 经度 |
| current | string | 当前天气指标（逗号分隔） |
| daily | string | 每日天气指标（逗号分隔） |
| timezone | string | 时区，"auto" 自动检测 |
| forecast_days | number | 预报天数，固定 7 |

**关键指标:**
- `temperature_2m` — 2 米处气温 (°C)
- `apparent_temperature` — 体感温度 (°C)
- `relative_humidity_2m` — 相对湿度 (%)
- `wind_speed_10m` — 10 米处风速 (km/h)
- `weather_code` — WMO 天气码

**响应示例:**
```json
{
  "current": {
    "temperature_2m": 22.5,
    "apparent_temperature": 23.1,
    "relative_humidity_2m": 65,
    "wind_speed_10m": 12.3,
    "weather_code": 1
  },
  "daily": {
    "time": ["2026-05-14", "2026-05-15", ...],
    "temperature_2m_max": [24.0, 23.5, ...],
    "temperature_2m_min": [16.0, 15.5, ...],
    "weather_code": [1, 3, ...]
  }
}
```

**注意:** Open-Meteo 完全免费，无需 API Key，无速率限制（但建议合理使用）。

---

## 8. 类型定义

### WeatherData（当前天气）

```typescript
interface WeatherData {
  temperature: number;        // 当前温度 (°C)
  feelsLike: number;          // 体感温度 (°C)
  humidity: number;           // 相对湿度 (%)
  windSpeed: number;          // 风速 (km/h)
  weatherCode: number;        // WMO 天气码
  weatherDescription: string; // 天气描述（如 "Clear sky"）
  iconName: string;           // 图标名（如 "sunny"）
}
```

### DailyForecast（每日预报）

```typescript
interface DailyForecast {
  date: string;               // 日期 (YYYY-MM-DD)
  maxTemp: number;            // 最高温 (°C)
  minTemp: number;            // 最低温 (°C)
  weatherCode: number;        // WMO 天气码
  weatherDescription: string; // 天气描述
  iconName: string;           // 图标名
}
```

### LocationResult（城市搜索结果）

```typescript
interface LocationResult {
  name: string;               // 城市名
  country: string;            // 国家
  state?: string;             // 省/州
  latitude: number;           // 纬度
  longitude: number;          // 经度
}
```

---

## 9. 环境配置

### 开发环境要求

| 工具 | 最低版本 |
|------|---------|
| Node.js | 18.x+ |
| npm | 9.x+ |
| Expo CLI | SDK 54 |
| (iOS) Xcode | 15+ (仅构建) |
| (Android) Android Studio | Hedgehog+ (仅构建) |

### app.json 关键配置

```json
{
  "expo": {
    "userInterfaceStyle": "dark",
    "ios": {
      "infoPlist": {
        "NSLocationWhenInUseUsageDescription": "We need your location to show local weather."
      }
    },
    "android": {
      "permissions": ["ACCESS_FINE_LOCATION"]
    },
    "plugins": [
      ["expo-location", {
        "locationWhenInUsePermission": "Allow WeatherApp to use your location for weather data."
      }]
    ]
  }
}
```

### 环境变量

本项目无需环境变量。Open-Meteo API 免费且无需认证。

---

## 10. 构建与部署

### 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npx expo start

# 交互命令
# 按 i → iOS 模拟器
# 按 a → Android 模拟器
# 按 w → Web 浏览器
# 扫码 → Expo Go 真机预览
```

### 构建生产版本（EAS Build）

```bash
# 安装 EAS CLI
npm install -g eas-cli

# iOS 构建
eas build --platform ios

# Android 构建
eas build --platform android

# 同时构建
eas build --platform all
```

### Web 部署

```bash
# 导出 Web 静态文件
npx expo export:web

# 输出目录: web-build/
# 可部署到 Vercel / Netlify / GitHub Pages
```

---

## 附录

### 依赖清单

```json
{
  "dependencies": {
    "expo": "~54.0.0",
    "expo-location": "~18.0.0",
    "expo-status-bar": "~2.2.0",
    "react": "19.0.0",
    "react-dom": "19.0.0",
    "react-native": "0.79.2",
    "react-native-web": "~0.20.0",
    "@react-navigation/native": "^7.0.0",
    "@react-navigation/native-stack": "^7.0.0",
    "react-native-screens": "~4.10.0",
    "react-native-safe-area-context": "~5.4.0",
    "@expo/metro-runtime": "~4.0.0",
    "@expo/vector-icons": "^14.0.0"
  }
}
```

### 已知限制

1. **Web 端定位精度** — 浏览器 `navigator.geolocation` 精度不如原生 GPS，WiFi 环境下约 50-200m 误差
2. **离线状态** — 无缓存机制，断网时无法显示数据（可后续添加 AsyncStorage 缓存）
3. **温度单位** — 当前固定为摄氏度，如需华氏度需在 API 请求中添加 `temperature_unit=fahrenheit`
4. **语言** — 天气描述固定为英文，城市名使用 Open-Meteo 的英文数据

### 后续扩展建议

- [ ] 添加温度单位切换（°C / °F）
- [ ] 添加多城市收藏列表
- [ ] 添加天气预警通知（Push Notification）
- [ ] 添加小时级预报
- [ ] 添加天气动画效果（Lottie）
- [ ] 添加 Widget（iOS 主屏小组件）
- [ ] 离线缓存（AsyncStorage + 上次数据展示）
- [ ] 多语言支持（i18n）
