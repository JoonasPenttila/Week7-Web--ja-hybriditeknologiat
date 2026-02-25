import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Keyboard,
} from 'react-native';

type GeoResult = {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
};

type WeatherResult = {
  temperature: number;
  windSpeed: number;
  time: string;
};

export default function App() {
  const [city, setCity] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState<GeoResult | null>(null);
  const [weather, setWeather] = useState<WeatherResult | null>(null);

  const fetchWeatherForCity = async () => {
    if (!city.trim()) {
      setError('Anna kaupungin nimi.');
      return;
    }

    setLoading(true);
    setError(null);
    setWeather(null);
    setLocation(null);
    Keyboard.dismiss();

    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          city.trim()
        )}&count=1&language=fi&format=json`
      );

      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError('Kaupunkia ei löytynyt.');
        setLoading(false);
        return;
      }

      const first: GeoResult = {
        name: geoData.results[0].name,
        country: geoData.results[0].country,
        latitude: geoData.results[0].latitude,
        longitude: geoData.results[0].longitude,
      };

      setLocation(first);

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${first.latitude}&longitude=${first.longitude}&current=temperature_2m,wind_speed_10m&timezone=auto`
      );

      const weatherData = await weatherResponse.json();

      const current = weatherData.current;

      const result: WeatherResult = {
        temperature: current.temperature_2m,
        windSpeed: current.wind_speed_10m,
        time: current.time,
      };

      setWeather(result);
    } catch (e) {
      setError('Virhe haettaessa tietoja.');
    } finally {
      setLoading(false);
    }
  };

  const getTemperatureComment = (temp: number): string => {
    if (temp < -10) return 'Todella kylmä – pukeudu hyvin.';
    if (temp < 0) return 'Pakkasta – muista pipo.';
    if (temp < 10) return 'Viileää – kevyt takki riittää.';
    if (temp < 20) return 'Miellyttävä sää.';
    if (temp < 30) return 'Lämmintä – t-paita riittää.';
    return 'Kuuma – muista juoda vettä.';
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Sääsovellus</Text>

      <TextInput
        style={styles.input}
        placeholder="Kaupunki"
        value={city}
        onChangeText={setCity}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={fetchWeatherForCity}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Haetaan...' : 'Hae sää'}
        </Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator size="large" color="#fff" />}

      {error && <Text style={styles.error}>{error}</Text>}

      {location && weather && (
        <View style={styles.card}>
          <Text style={styles.city}>
            {location.name}, {location.country}
          </Text>
          <Text style={styles.info}>
            Lämpötila: {weather.temperature.toFixed(1)} °C
          </Text>
          <Text style={styles.info}>
            Tuuli: {weather.windSpeed.toFixed(1)} m/s
          </Text>
          <Text style={styles.info}>Aika: {weather.time}</Text>

          <Text style={styles.comment}>
            {getTemperatureComment(weather.temperature)}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: 20,
  },
  title: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 8,
    color: '#fff',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  error: {
    color: '#f87171',
    textAlign: 'center',
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 10,
  },
  city: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  info: {
    color: '#fff',
    marginBottom: 4,
  },
  comment: {
    marginTop: 10,
    color: '#93c5fd',
    fontStyle: 'italic',
  },
});
