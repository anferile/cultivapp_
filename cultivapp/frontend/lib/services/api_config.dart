/// Configuración de la API.
///
/// La URL base se puede pasar al compilar/ejecutar con --dart-define:
///
///   flutter run --dart-define=API_BASE_URL=http://localhost:4000/api/v1
///
/// Si no se especifica, usa localhost:4000 (correcto para web/Chrome).
class ApiConfig {
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:4000/api/v1',
  );

  static const Duration timeout = Duration(seconds: 20);
}
