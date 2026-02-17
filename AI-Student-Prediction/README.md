# Student Pass/Fail Prediction using Neural Network (brain.js)

## 📌 Project Description
This project predicts whether a student will pass or fail using a neural network built with JavaScript and the brain.js library.

The system reads student data from CSV files, trains a neural network, tests its performance, and allows running multiple experiments to compare model accuracy.

---

## 📊 Dataset
The dataset is based on the **Student Performance Dataset**.

Source: Student Performance Dataset (Kaggle).
The dataset contains student-related features used for predicting academic performance.

Each row represents a student and includes features such as:
- study time
- absences
- previous grades
- health
- free time
- failures

Target column:
- `pass` → 1 = pass, 0 = fail

---

## 🧠 Model
The neural network was built using **brain.js**.

Two experiments were tested:

- Hidden layer with 6 neurons
- Hidden layer with 4 neurons

The system automatically selects the model with the best accuracy.

---

## 🖥 Interface
The project includes a simple visual interface that allows:

- Selecting train.csv and test.csv files
- Training the model
- Running experiments
- Testing predictions
- Viewing accuracy and error

---

## ▶ How to Run the Project

1. Open the project folder in **VS Code**
2. Run **Live Server** on:
