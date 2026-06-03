import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Keyboard,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 1. Типизация (ты это любишь в Next.js)
interface Task {
  id: string;
  text: string;
  completed: boolean;
}

const STORAGE_KEY = '@todo_tasks';

export default function App() {
  // Состояния
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputText, setInputText] = useState('');

  // Состояния для редактирования
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // 2. Загрузка данных при первом рендере (аналог componentDidMount)
  useEffect(() => {
    loadTasks();
  }, []);

  // 3. Сохранение данных при каждом изменении массива tasks
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      }
    } catch (error) {
      console.error('Ошибка загрузки задач:', error);
    }
  };

  const saveTasks = async (tasksToSave: Task[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasksToSave));
    } catch (error) {
      console.error('Ошибка сохранения задач:', error);
    }
  };

  // --- ЛОГИКА ---

  const addTask = () => {
    if (inputText.trim() === '') return;

    const newTask: Task = {
      id: Date.now().toString(), // Простой генератор ID
      text: inputText.trim(),
      completed: false,
    };

    setTasks([newTask, ...tasks]);
    setInputText('');
    Keyboard.dismiss(); // Скрываем клавиатуру после добавления
  };

  const deleteTask = (id: string) => {
    Alert.alert('Удаление', 'Удалить эту задачу?', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => {
          setTasks(tasks.filter(task => task.id !== id));
        }},
    ]);
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = () => {
    if (editText.trim() === '') return;

    setTasks(tasks.map(task =>
        task.id === editingId ? { ...task, text: editText.trim() } : task
    ));
    setEditingId(null);
    setEditText('');
    Keyboard.dismiss();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  // --- РЕНДЕР ---

  // Функция рендера одного элемента списка (аналог тела .map())
  const renderItem = ({ item }: { item: Task }) => {
    const isEditing = editingId === item.id;

    return (
        <View style={styles.taskContainer}>
          {isEditing ? (
              // Режим редактирования
              <View style={styles.editRow}>
                <TextInput
                    style={styles.editInput}
                    value={editText}
                    onChangeText={setEditText}
                    autoFocus
                />
                <TouchableOpacity style={[styles.btn, styles.btnSave]} onPress={saveEdit}>
                  <Text style={styles.btnText}>✓</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={cancelEdit}>
                  <Text style={styles.btnText}>✕</Text>
                </TouchableOpacity>
              </View>
          ) : (
              // Режим просмотра
              <>
                <TouchableOpacity
                    style={styles.textContainer}
                    onPress={() => toggleTask(item.id)}
                    activeOpacity={0.7}
                >
                  <Text style={[
                    styles.taskText,
                    item.completed && styles.taskTextCompleted
                  ]}>
                    {item.text}
                  </Text>
                </TouchableOpacity>

                <View style={styles.actions}>
                  <TouchableOpacity style={[styles.btn, styles.btnEdit]} onPress={() => startEdit(item)}>
                    <Text style={styles.btnText}>✎</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.btn, styles.btnDelete]} onPress={() => deleteTask(item.id)}>
                    <Text style={styles.btnText}>🗑</Text>
                  </TouchableOpacity>
                </View>
              </>
          )}
        </View>
    );
  };

  return (
      <View style={styles.container}>
        <Text style={styles.header}>Мои задачи</Text>

        {/* Форма добавления */}
        <View style={styles.inputContainer}>
          <TextInput
              style={styles.input}
              placeholder="Новая задача..."
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={addTask} // Добавление по нажатию Enter на клавиатуре
              returnKeyType="done"
          />
          <TouchableOpacity style={styles.addButton} onPress={addTask}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Список задач */}
        <FlatList
            data={tasks}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Список задач пуст. Добавьте первую!</Text>
            }
        />
      </View>
  );
}

// --- СТИЛИ (Аналог Chakra UI theme, но нативный) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 60, // Отступ под статус-бар
    paddingHorizontal: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius:  8,
    paddingHorizontal: 15,
    fontSize: 16,
    height: 50,
  },
  addButton: {
    backgroundColor: '#007AFF',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  listContainer: {
    paddingBottom: 40,
  },
  taskContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2, // Тень для Android
  },
  textContainer: {
    flex: 1,
  },
  taskText: {
    fontSize: 16,
    color: '#333',
  },
  taskTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#888',
  },
  actions: {
    flexDirection: 'row',
  },
  btn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  btnEdit: {
    backgroundColor: '#FF9500',
  },
  btnDelete: {
    backgroundColor: '#FF3B30',
  },
  btnSave: {
    backgroundColor: '#34C759',
  },
  btnCancel: {
    backgroundColor: '#8E8E93',
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  editRow: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
  },
  editInput: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#007AFF',
    fontSize: 16,
    marginRight: 10,
    paddingVertical: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    fontSize: 16,
    marginTop: 40,
  },
});