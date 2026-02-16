import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";
import { db } from "./firebase.js";
import { ref, set, onValue, remove, update } from "firebase/database";

export default function App() {
  const [todo, setTodo] = useState("");
  const [todos, setTodos] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  // 🔄 READ
  useEffect(() => {
    const todosRef = ref(db, "todos");

    const unsubscribe = onValue(todosRef, (snapshot) => {
      const data = snapshot.val();

      if (data) {
        const todoList = Object.entries(data).map(([id, value]) => ({
          id,
          ...value,
        }));
        setTodos(todoList.reverse());
      } else {
        setTodos([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // ➕ CREATE
  const handleAdd = async () => {
    if (!todo.trim()) return;

    try {
      await set(ref(db, "todos/" + Date.now().toString()), {
        text: todo,
        completed: false,
      });
      setTodo("");
    } catch (e) {
      console.log("Add error:", e);
    }
  };

  // ✅ TOGGLE COMPLETE
  const handleToggle = async (item) => {
    try {
      await update(ref(db, "todos/" + item.id), {
        completed: !item.completed,
      });
    } catch (e) {
      console.log("Toggle error:", e);
    }
  };

  // ✏️ UPDATE
  const handleEditSave = async (id) => {
    if (!editText.trim()) return;

    try {
      await update(ref(db, "todos/" + id), { text: editText });
      setEditId(null);
      setEditText("");
    } catch (e) {
      console.log("Update error:", e);
    }
  };

  // ❌ DELETE SINGLE
  const handleDelete = async (id) => {
    try {
      await remove(ref(db, "todos/" + id));
    } catch (e) {
      console.log("Delete error:", e);
    }
  };

  // 🔵 SELECT TODO
  const handleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // 🗑 DELETE SELECTED
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) {
      Alert.alert("No task selected");
      return;
    }

    try {
      await Promise.all(
        selectedIds.map((id) => remove(ref(db, "todos/" + id)))
      );
      setSelectedIds([]);
    } catch (e) {
      console.log("Delete selected error:", e);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My To-Dos 📝</Text>

      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Type a new task..."
          value={todo}
          onChangeText={setTodo}
        />

        <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
          <Text style={styles.addText}>+</Text>
        </TouchableOpacity>
      </View>


      
      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.todoItem, item.completed && styles.todoDone]}>
            
            {/* Select checkbox */}
            <TouchableOpacity onPress={() => handleSelect(item.id)}>
              <Text style={styles.icon}>
                {selectedIds.includes(item.id) ? "🔴" : "⚪"}
              </Text>
            </TouchableOpacity>

           

            
            {editId === item.id ? (
              <TextInput
                style={styles.inlineInput}
                value={editText}
                onChangeText={setEditText}
                autoFocus
              />
            ) : (
              <Text
                style={[
                  styles.todoText,
                  item.completed && styles.textDone,
                ]}
              >
                {item.text}
              </Text>
            )}

            
            {editId === item.id ? (
              <TouchableOpacity onPress={() => handleEditSave(item.id)}>
                <Text style={styles.icon}>💾</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setEditId(item.id);
                  setEditText(item.text);
                }}
              >
                <Text style={styles.icon}>✏️</Text>
              </TouchableOpacity>
            )}

            
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Text style={styles.icon}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      
      
      <TouchableOpacity
        style={styles.deleteSelectedBtn}
        onPress={handleDeleteSelected}
      >
        <Text style={styles.deleteSelectedText}>
          Delete Selected ({selectedIds.length})
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: "#f3f4f6",
  },

  header: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 20,
    color: "#111",
  },

  inputContainer: {
    flexDirection: "row",
    marginBottom: 15,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 5,
    elevation: 3,
  },

  input: {
    flex: 1,
    paddingHorizontal: 10,
    height: 45,
  },

  addButton: {
    width: 45,
    height: 45,
    backgroundColor: "#22c55e",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },

  addText: {
    fontSize: 24,
    color: "#fff",
  },

  deleteSelectedBtn: {
    backgroundColor: "#ef4444",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 15,
  },

  deleteSelectedText: {
    color: "#fff",
    fontWeight: "600",
  },

  todoItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
    gap: 8,
  },

  todoDone: {
    backgroundColor: "#e5e7eb",
  },

  todoText: {
    flex: 1,
    fontSize: 16,
    color: "#111",
  },

  textDone: {
    textDecorationLine: "line-through",
    color: "#888",
  },

  inlineInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#22c55e",
    borderRadius: 6,
    paddingHorizontal: 8,
    height: 36,
  },

  icon: {
    fontSize: 18,
  },
});
