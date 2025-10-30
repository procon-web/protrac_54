# Weather Integration Guide

## Overview

The app now includes comprehensive automated weather logging functionality using the OpenWeatherMap API. This guide explains how to set up and use weather features.

## Features Implemented

### 1. Automated Weather Logging
- **Auto-populate daily reports** with real-time weather data
- Weather data includes:
  - Temperature (Celsius)
  - Feels-like temperature
  - Humidity percentage
  - Wind speed and direction
  - Cloud coverage
  - Visibility
  - Weather conditions (sunny, cloudy, rainy, etc.)
  - Sunrise and sunset times

### 2. Historical Weather Data
- Retrieve past weather data for claims and disputes
- Weather history automatically saved locally for offline access
- Query historical weather by date and location

### 3. Weather Delay Tracking
- Log weather-related delays with:
  - Delay reason (rain, storm, wind, temperature, other)
  - Duration in hours
  - Affected activities
  - Full weather conditions at time of delay
- Weather delay recommendations based on conditions:
  - Thunderstorms
  - Heavy rain with strong winds
  - High winds (> 15 m/s) - unsafe for crane operations
  - Extreme heat (> 38°C)
  - Low visibility (< 1km)

### 4. Concrete Pour Temperature Logging
- Track temperature readings during concrete pours
- Multiple temperature readings per pour:
  - Time of reading
  - Ambient temperature
  - Concrete temperature
  - Weather conditions at time of reading
- Automatic weather data integration for each reading
- Support for different pour types (foundation, column, slab, etc.)

## Setup

### 1. Get OpenWeatherMap API Key

1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Get your API key from your account dashboard
4. Copy the API key

### 2. Configure API Key

Add your API key to the `.env` file:

```env
EXPO_PUBLIC_OPENWEATHERMAP_API_KEY=your-api-key-here
```

### 3. Set Project Location

Before using weather features, you need to set the GPS coordinates for your project:

```typescript
import { weatherService } from '@/services/weatherService';

// Set project location (latitude, longitude)
await weatherService.setProjectLocation('proj1', {
  latitude: 1.3521,  // Singapore latitude
  longitude: 103.8198  // Singapore longitude
});
```

## Usage

### Getting Current Weather

```typescript
import { weatherService } from '@/services/weatherService';

// Get project location
const location = await weatherService.getProjectLocation(projectId);

if (location) {
  // Fetch current weather
  const weather = await weatherService.getCurrentWeather(location);
  
  if (weather) {
    console.log(`Temperature: ${weather.temperature}°C`);
    console.log(`Conditions: ${weather.description}`);
    console.log(`Wind Speed: ${weather.windSpeed} m/s`);
  }
}
```

### Getting Historical Weather

```typescript
// Get weather for a specific date
const date = new Date('2025-10-14');
const location = await weatherService.getProjectLocation(projectId);

if (location) {
  const historicalWeather = await weatherService.getHistoricalWeather(location, date);
  
  if (historicalWeather) {
    console.log(`Weather on ${date.toDateString()}:`);
    console.log(`Temperature: ${historicalWeather.temperature}°C`);
  }
}
```

### Weather Delay Tracking

```typescript
// Save a weather delay
const delay: Omit<WeatherDelay, 'id' | 'createdAt'> = {
  date: '2025-10-27',
  projectId: 'proj1',
  buildingId: 'bld1',
  reason: 'rain',
  description: 'Heavy rainfall prevented concrete pour',
  delayHours: 4,
  weatherData: currentWeather,
  affectedActivities: ['Concrete pouring', 'External works'],
  createdBy: 'user1',
  createdByName: 'John Smith',
};

await weatherService.saveWeatherDelay(delay);

// Retrieve weather delays
const delays = await weatherService.getWeatherDelays('proj1', '2025-10-01', '2025-10-31');
console.log(`Total delays this month: ${delays.length}`);
```

### Concrete Temperature Logging

```typescript
// Save a concrete temperature log
const log: Omit<ConcreteTemperatureLog, 'id' | 'createdAt'> = {
  date: '2025-10-27',
  projectId: 'proj1',
  buildingId: 'bld1',
  buildingName: 'Building A',
  pourType: 'Foundation Slab',
  startTime: '08:00',
  endTime: '15:00',
  temperatures: [
    {
      time: '08:00',
      ambientTemp: 28,
      concreteTemp: 32,
      weatherData: weather8am,
    },
    {
      time: '12:00',
      ambientTemp: 35,
      concreteTemp: 38,
      weatherData: weather12pm,
    },
  ],
  notes: 'Used retarding admixture due to high ambient temperature',
  createdBy: 'user1',
  createdByName: 'John Smith',
};

await weatherService.saveConcreteTemperatureLog(log);

// Retrieve concrete logs
const logs = await weatherService.getConcreteTemperatureLogs('proj1', '2025-10-01', '2025-10-31');
```

## Components

### WeatherCard

Display current weather conditions with recommendations:

```typescript
import WeatherCard from '@/components/WeatherCard';

<WeatherCard
  weather={currentWeather}
  loading={loadingWeather}
  onRefresh={handleRefreshWeather}
  onLogDelay={handleLogDelay}
  showDelayButton={true}
/>
```

### WeatherDelayModal

Modal for logging weather delays:

```typescript
import WeatherDelayModal from '@/components/WeatherDelayModal';

<WeatherDelayModal
  visible={showModal}
  onClose={() => setShowModal(false)}
  onSave={handleSaveDelay}
  weatherData={currentWeather}
  date="2025-10-27"
  projectId="proj1"
  buildingId="bld1"
/>
```

### ConcreteTemperatureModal

Modal for logging concrete temperature readings:

```typescript
import ConcreteTemperatureModal from '@/components/ConcreteTemperatureModal';

<ConcreteTemperatureModal
  visible={showModal}
  onClose={() => setShowModal(false)}
  onSave={handleSaveLog}
  date="2025-10-27"
  projectId="proj1"
  buildingId="bld1"
  buildingName="Building A"
/>
```

## Data Persistence

All weather data is automatically saved locally using AsyncStorage:

- **Current weather**: Cached for 10 minutes to reduce API calls
- **Weather history**: Stored by date and location
- **Weather delays**: Stored per project
- **Concrete temperature logs**: Stored per project

Data can be synced to Firebase when connected.

## API Limits

OpenWeatherMap free tier includes:
- 1,000 API calls per day
- 60 API calls per minute

The app implements caching to minimize API calls:
- Current weather cached for 10 minutes
- Historical weather cached permanently after first fetch

## Best Practices

1. **Set Project Location Early**: Configure project GPS coordinates during project setup
2. **Use Weather Recommendations**: Pay attention to weather warnings for safety
3. **Log Delays Promptly**: Record weather delays as they occur for accurate claims
4. **Track Concrete Pours**: Always log temperature readings for critical concrete pours
5. **Offline Support**: Weather history is cached locally for offline access

## Troubleshooting

### Weather Data Not Loading

1. Check API key is correctly configured in `.env`
2. Verify project location is set
3. Check network connectivity
4. Review API quota limits

### Historical Data Missing

- Historical weather API requires a paid subscription for data older than 5 days
- Fallback to locally stored weather history

### Inaccurate Location

- Ensure GPS coordinates are accurate for your project site
- Use a mapping service to verify coordinates

## Future Enhancements

Potential improvements for future versions:
- Weather forecast integration (5-day forecast)
- Weather-based notifications (storm warnings)
- Weather impact on schedule (automatic delay calculations)
- Multi-location support for large projects
- Weather-based productivity tracking

## Support

For issues or questions:
1. Check API key configuration
2. Verify project location settings
3. Review network connectivity
4. Check OpenWeatherMap service status

## References

- [OpenWeatherMap API Documentation](https://openweathermap.org/api)
- [OpenWeatherMap Pricing](https://openweathermap.org/price)
- [Weather API Best Practices](https://openweathermap.org/appid)
