import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:uuid/uuid.dart';
import '../models/models.dart';
import '../services/api_service.dart';

/// Estado global de la aplicación.
/// Todas las operaciones van al backend via [ApiService].
class AppState extends ChangeNotifier {
  final _uuid = const Uuid();
  final ApiService api = ApiService();

  bool _isDarkMode = false;
  bool _isLoggedIn = false;
  AppUser? _currentUser;
  String? _lastError;

  final List<Crop> _crops = [];
  final List<Activity> _activities = [];
  final List<Expense> _expenses = [];
  bool _isLoading = false;

  bool get isDarkMode => _isDarkMode;
  bool get isLoggedIn => _isLoggedIn;
  AppUser? get currentUser => _currentUser;
  String? get lastError => _lastError;

  List<Crop> get crops => List.unmodifiable(_crops.where((c) => !c.isArchived));
  List<Crop> get archivedCrops =>
      List.unmodifiable(_crops.where((c) => c.isArchived));
  List<Activity> get activities => List.unmodifiable(_activities);
  List<Expense> get expenses => List.unmodifiable(_expenses);
  bool get isLoading => _isLoading;

  double get totalInvested =>
      _activities.fold(0.0, (sum, a) => sum + a.cost) +
      _expenses.fold(0.0, (sum, e) => sum + e.amount);

  double get totalActivitiesCost =>
      _activities.fold(0.0, (sum, a) => sum + a.cost);

  double get totalExpensesCost =>
      _expenses.fold(0.0, (sum, e) => sum + e.amount);

  List<Activity> activitiesForCrop(String cropId) =>
      _activities.where((a) => a.cropId == cropId).toList()
        ..sort((a, b) => b.date.compareTo(a.date));

  List<Expense> expensesForCrop(String cropId) =>
      _expenses.where((e) => e.cropId == cropId).toList()
        ..sort((a, b) => b.date.compareTo(a.date));

  double totalCostForCrop(String cropId) {
    final actCost = _activities
        .where((a) => a.cropId == cropId)
        .fold(0.0, (sum, a) => sum + a.cost);
    final expCost = _expenses
        .where((e) => e.cropId == cropId)
        .fold(0.0, (sum, e) => sum + e.amount);
    return actCost + expCost;
  }

  Activity? lastActivityForCrop(String cropId) {
    final list = activitiesForCrop(cropId);
    return list.isNotEmpty ? list.first : null;
  }

  List<Activity> get recentActivities {
    final sorted = List<Activity>.from(_activities)
      ..sort((a, b) => b.date.compareTo(a.date));
    return sorted.take(5).toList();
  }

  List<Activity> get allActivitiesSorted {
    return List<Activity>.from(_activities)
      ..sort((a, b) => b.date.compareTo(a.date));
  }

  Crop? cropById(String id) => _crops.where((c) => c.id == id).firstOrNull;

  /// Genera un UUID nuevo (usado por formularios para IDs locales transitorios).
  String newId() => _uuid.v4();

  AppState() {
    _bootstrap();
  }

  Future<void> _bootstrap() async {
    final prefs = await SharedPreferences.getInstance();
    _isDarkMode = prefs.getBool('darkMode') ?? false;
    await api.loadToken();
    if (api.isAuthenticated) {
      try {
        final user = await api.me();
        _currentUser = user;
        _isLoggedIn = true;
        await _refreshFromApi();
      } catch (_) {
        await api.clearToken();
      }
    }
    notifyListeners();
  }

  Future<void> _refreshFromApi() async {
    try {
      final crops = await api.listCrops();
      final archived = await api.listArchivedCrops();
      final activities = await api.listActivities();
      final expenses = await api.listExpenses();
      _crops
        ..clear()
        ..addAll(crops)
        ..addAll(archived);
      _activities
        ..clear()
        ..addAll(activities);
      _expenses
        ..clear()
        ..addAll(expenses);
    } catch (e) {
      _lastError = e.toString();
    }
  }

  // ── Configuración ────────────────────────────────────────────────────────────

  void toggleDarkMode() async {
    _isDarkMode = !_isDarkMode;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('darkMode', _isDarkMode);
    notifyListeners();
  }

  void setLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  // ── Auth ─────────────────────────────────────────────────────────────────────

  Future<bool> register(String fullName, String contact, String password) async {
    setLoading(true);
    _lastError = null;
    try {
      final user = await api.register(
        fullName: fullName,
        email: contact,
        password: password,
      );
      _currentUser = user;
      _isLoggedIn = true;
      await _refreshFromApi();
      setLoading(false);
      notifyListeners();
      return true;
    } on ApiException catch (e) {
      _lastError = e.message;
      setLoading(false);
      return false;
    }
  }

  Future<bool> login(String contact, String password) async {
    setLoading(true);
    _lastError = null;
    try {
      final user = await api.login(contact, password);
      _currentUser = user;
      _isLoggedIn = true;
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('loggedContact', contact);
      await _refreshFromApi();
      setLoading(false);
      notifyListeners();
      return true;
    } on ApiException catch (e) {
      _lastError = e.message;
      setLoading(false);
      return false;
    }
  }

  Future<void> logout() async {
    _isLoggedIn = false;
    _currentUser = null;
    _crops.clear();
    _activities.clear();
    _expenses.clear();
    await api.logout();
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('loggedContact');
    notifyListeners();
  }

  // ── Cultivos ─────────────────────────────────────────────────────────────────

  Future<void> addCrop(Crop crop) async {
    try {
      final created = await api.createCrop(
        name: crop.name,
        type: crop.type,
        location: crop.location,
        sowingDate: crop.sowingDate,
        status: crop.status,
      );
      _crops.add(created);
    } on ApiException catch (e) {
      _lastError = e.message;
      _crops.add(crop); // optimistic fallback
    }
    notifyListeners();
  }

  Future<void> updateCrop(Crop updated) async {
    final index = _crops.indexWhere((c) => c.id == updated.id);
    if (index == -1) return;
    try {
      final r = await api.updateCrop(updated.id, {
        'name': updated.name,
        'type': updated.type,
        'location': updated.location,
        'sowingDate': updated.sowingDate.toIso8601String(),
        'status': updated.status.name.toUpperCase(),
      });
      _crops[index] = r;
    } on ApiException catch (e) {
      _lastError = e.message;
      _crops[index] = updated;
    }
    notifyListeners();
  }

  Future<void> archiveCrop(String id, CropStatus finalStatus, String reason) async {
    try {
      await api.archiveCrop(id, reason);
    } on ApiException catch (e) {
      _lastError = e.message;
    }
    final index = _crops.indexWhere((c) => c.id == id);
    if (index != -1) {
      _crops[index] = _crops[index].copyWith(
        isArchived: true,
        status: finalStatus,
        archiveReason: reason,
        archivedAt: DateTime.now(),
      );
      notifyListeners();
    }
  }

  Future<void> deleteCrop(String id) async {
    try {
      await api.deleteCrop(id);
    } on ApiException catch (e) {
      _lastError = e.message;
    }
    _crops.removeWhere((c) => c.id == id);
    _activities.removeWhere((a) => a.cropId == id);
    _expenses.removeWhere((e) => e.cropId == id);
    notifyListeners();
  }

  // ── Actividades ───────────────────────────────────────────────────────────────

  Future<void> addActivity(Activity activity) async {
    try {
      final created = await api.createActivity(
        cropId: activity.cropId,
        type: activity.type,
        date: activity.date,
        description: activity.description,
        cost: activity.cost,
      );
      _activities.add(created);
    } on ApiException catch (e) {
      _lastError = e.message;
      _activities.add(activity);
    }
    notifyListeners();
  }

  Future<void> deleteActivity(String id) async {
    try {
      await api.deleteActivity(id);
    } on ApiException catch (e) {
      _lastError = e.message;
    }
    _activities.removeWhere((a) => a.id == id);
    notifyListeners();
  }

  // ── Gastos ────────────────────────────────────────────────────────────────────

  Future<void> addExpense(Expense expense) async {
    try {
      final created = await api.createExpense(
        cropId: expense.cropId,
        description: expense.description,
        amount: expense.amount,
        category: expense.category,
        date: expense.date,
      );
      _expenses.add(created);
    } on ApiException catch (e) {
      _lastError = e.message;
      _expenses.add(expense);
    }
    notifyListeners();
  }

  Future<void> deleteExpense(String id) async {
    try {
      await api.deleteExpense(id);
    } on ApiException catch (e) {
      _lastError = e.message;
    }
    _expenses.removeWhere((e) => e.id == id);
    notifyListeners();
  }
}
