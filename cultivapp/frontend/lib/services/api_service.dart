import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../models/models.dart';
import 'api_config.dart';

/// Thrown for any non-2xx response or network error.
class ApiException implements Exception {
  final String message;
  final int? statusCode;
  ApiException(this.message, {this.statusCode});
  @override
  String toString() => 'ApiException($statusCode): $message';
}

/// Talks to the CultivApp REST API.
/// Token persistence uses SharedPreferences (key: `auth_token`).
class ApiService {
  static const _tokenKey = 'auth_token';
  String? _token;

  Future<void> loadToken() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString(_tokenKey);
  }

  Future<void> _saveToken(String token) async {
    _token = token;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
  }

  Future<void> clearToken() async {
    _token = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
  }

  bool get isAuthenticated => _token != null && _token!.isNotEmpty;

  Map<String, String> _headers({bool jsonBody = true}) {
    return {
      if (jsonBody) 'Content-Type': 'application/json',
      'Accept': 'application/json',
      if (_token != null) 'Authorization': 'Bearer $_token',
    };
  }

  Uri _uri(String path, [Map<String, dynamic>? query]) {
    final base = Uri.parse(ApiConfig.baseUrl);
    return base.replace(
      path: base.path + path,
      queryParameters: query?.map((k, v) => MapEntry(k, v.toString())),
    );
  }

  Future<dynamic> _send(Future<http.Response> Function() fn) async {
    try {
      final res = await fn().timeout(ApiConfig.timeout);
      final body = res.body.isEmpty ? null : jsonDecode(res.body);
      if (res.statusCode >= 200 && res.statusCode < 300) {
        return body is Map ? body['data'] : body;
      }
      final msg = (body is Map && body['error'] != null)
          ? body['error'].toString()
          : 'Error HTTP ${res.statusCode}';
      throw ApiException(msg, statusCode: res.statusCode);
    } on TimeoutException {
      throw ApiException('Tiempo de espera agotado. Verifica tu conexión.');
    } on http.ClientException catch (e) {
      throw ApiException('No se pudo conectar al servidor: ${e.message}');
    }
  }

  Future<dynamic> get(String path, [Map<String, dynamic>? query]) =>
      _send(() => http.get(_uri(path, query), headers: _headers(jsonBody: false)));

  Future<dynamic> post(String path, Object? body) =>
      _send(() => http.post(_uri(path), headers: _headers(), body: jsonEncode(body)));

  Future<dynamic> patch(String path, Object? body) =>
      _send(() => http.patch(_uri(path), headers: _headers(), body: jsonEncode(body)));

  Future<dynamic> delete(String path) =>
      _send(() => http.delete(_uri(path), headers: _headers(jsonBody: false)));

  // ---------- Auth ----------
  Future<AppUser> login(String email, String password) async {
    final data = await post('/auth/login', {'email': email, 'password': password});
    await _saveToken(data['token']);
    return _userFromJson(data['user']);
  }

  Future<AppUser> register({
    required String fullName,
    required String email,
    String? contact,
    required String password,
  }) async {
    final data = await post('/auth/register', {
      'fullName': fullName,
      'email': email,
      'contact': contact,
      'password': password,
    });
    await _saveToken(data['token']);
    return _userFromJson(data['user']);
  }

  Future<void> logout() => clearToken();

  Future<AppUser> me() async {
    final data = await get('/auth/me');
    return _userFromJson(data);
  }

  Future<String> recover(String email) async {
    final data = await post('/auth/recover', {'email': email});
    return data['message']?.toString() ?? '';
  }

  // ---------- Crops ----------
  Future<List<Crop>> listCrops() async {
    final data = await get('/crops') as List;
    return data.map((j) => _cropFromJson(j)).toList();
  }

  Future<List<Crop>> listArchivedCrops() async {
    final data = await get('/crops/archived') as List;
    return data.map((j) => _cropFromJson(j)).toList();
  }

  Future<Crop> createCrop({
    required String name,
    required String type,
    required String location,
    required DateTime sowingDate,
    double? expectedYield,
    double? area,
    CropStatus status = CropStatus.active,
  }) async {
    final data = await post('/crops', {
      'name': name,
      'type': type,
      'location': location,
      'sowingDate': sowingDate.toIso8601String(),
      if (expectedYield != null) 'expectedYield': expectedYield,
      if (area != null) 'area': area,
      'status': _cropStatusToApi(status),
    });
    return _cropFromJson(data);
  }

  Future<Crop> updateCrop(String id, Map<String, dynamic> changes) async {
    final data = await patch('/crops/$id', changes);
    return _cropFromJson(data);
  }

  Future<void> archiveCrop(String id, String reason) =>
      post('/crops/$id/archive', {'reason': reason});

  Future<void> deleteCrop(String id) => delete('/crops/$id');

  // ---------- Activities ----------
  Future<List<Activity>> listActivities({String? cropId}) async {
    final data = await get('/activities', {if (cropId != null) 'cropId': cropId});
    final items = (data['items'] as List?) ?? const [];
    return items.map((j) => _activityFromJson(j)).toList();
  }

  Future<Activity> createActivity({
    required String cropId,
    required ActivityType type,
    required DateTime date,
    required String description,
    double cost = 0,
    double? quantity,
    String? unit,
  }) async {
    final data = await post('/activities', {
      'cropId': cropId,
      'type': _activityTypeToApi(type),
      'date': date.toIso8601String(),
      'description': description,
      'cost': cost,
      if (quantity != null) 'quantity': quantity,
      if (unit != null) 'unit': unit,
    });
    return _activityFromJson(data);
  }

  Future<void> deleteActivity(String id) => delete('/activities/$id');

  // ---------- Expenses ----------
  Future<List<Expense>> listExpenses({String? cropId}) async {
    final data = await get('/expenses', {if (cropId != null) 'cropId': cropId});
    final items = (data['items'] as List?) ?? const [];
    return items.map((j) => _expenseFromJson(j)).toList();
  }

  Future<Expense> createExpense({
    required String cropId,
    required String description,
    required double amount,
    required String category,
    required DateTime date,
  }) async {
    final data = await post('/expenses', {
      'cropId': cropId,
      'description': description,
      'amount': amount,
      'category': category,
      'date': date.toIso8601String(),
    });
    return _expenseFromJson(data);
  }

  Future<void> deleteExpense(String id) => delete('/expenses/$id');

  // ---------- Reports ----------
  Future<Map<String, dynamic>> dashboard() async {
    final data = await get('/reports/dashboard');
    return Map<String, dynamic>.from(data);
  }

  Future<Map<String, dynamic>> forecast({int months = 3}) async {
    final data = await get('/reports/forecast', {'months': months});
    return Map<String, dynamic>.from(data);
  }

  Future<Map<String, dynamic>> massBalance(String cropId) async {
    final data = await get('/reports/mass-balance/$cropId');
    return Map<String, dynamic>.from(data);
  }

  // ---------- (de)serializers ----------
  AppUser _userFromJson(dynamic j) => AppUser(
        id: j['id'],
        fullName: j['fullName'] ?? '',
        contact: j['email'] ?? j['contact'] ?? '',
        password: '',
      );

  Crop _cropFromJson(dynamic j) => Crop(
        id: j['id'],
        name: j['name'] ?? '',
        type: j['type'] ?? '',
        location: j['location'] ?? '',
        sowingDate: DateTime.parse(j['sowingDate']),
        status: _cropStatusFromApi(j['status']),
        createdAt: DateTime.parse(j['createdAt']),
        isArchived: j['isArchived'] == true,
        archiveReason: j['archiveReason'],
        archivedAt: j['archivedAt'] != null ? DateTime.tryParse(j['archivedAt']) : null,
      );

  Activity _activityFromJson(dynamic j) => Activity(
        id: j['id'],
        cropId: j['cropId'],
        type: _activityTypeFromApi(j['type']),
        date: DateTime.parse(j['date']),
        description: j['description'] ?? '',
        cost: (j['cost'] ?? 0).toDouble(),
        createdAt: DateTime.parse(j['createdAt']),
      );

  Expense _expenseFromJson(dynamic j) => Expense(
        id: j['id'],
        cropId: j['cropId'],
        description: j['description'] ?? '',
        amount: (j['amount'] ?? 0).toDouble(),
        category: j['category'] ?? '',
        date: DateTime.parse(j['date']),
        createdAt: DateTime.parse(j['createdAt']),
      );

  String _cropStatusToApi(CropStatus s) => s.name.toUpperCase();
  CropStatus _cropStatusFromApi(String? s) {
    switch (s) {
      case 'ACTIVE':
        return CropStatus.active;
      case 'GROWING':
        return CropStatus.growing;
      case 'HARVESTED':
        return CropStatus.harvested;
      case 'CANCELLED':
        return CropStatus.cancelled;
      default:
        return CropStatus.active;
    }
  }

  String _activityTypeToApi(ActivityType t) => t.name.toUpperCase();
  ActivityType _activityTypeFromApi(String? s) {
    switch (s) {
      case 'IRRIGATION':
        return ActivityType.irrigation;
      case 'FERTILIZATION':
        return ActivityType.fertilization;
      case 'FUMIGATION':
        return ActivityType.fumigation;
      case 'HARVEST':
        return ActivityType.harvest;
      default:
        return ActivityType.other;
    }
  }
}
