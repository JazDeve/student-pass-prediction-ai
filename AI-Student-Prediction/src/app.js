let net = null;
let trainRows = null;
let testRows = null;

const tableBody = document.querySelector("#resultsTable tbody");
const out = document.getElementById("out");
const trainFileInput = document.getElementById("trainFile");
const testFileInput = document.getElementById("testFile");
const btnTrain = document.getElementById("btnTrain");
const btnTest = document.getElementById("btnTest");
const btnExperiments = document.getElementById("btnExperiments");

function log(msg) {
    out.textContent += "\n" + msg;
}




function parseCSVFile(file, cb) {
    Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => cb(results.data, null),
        error: (err) => cb(null, err),
    });
}




function rowToTrainingItem(row) {
    // שמות עמודות חייבים להיות בדיוק:
    // isMale, studytime, failures, freetime, health, absences, G1, G2, pass

    const input = {
        isMale: row.isMale,
        studytime: row.studytime,
        failures: row.failures,
        freetime: row.freetime,
        health: row.health,
        absences: row.absences,
        G1: row.G1,
        G2: row.G2,
    };

    const output = { pass: row.pass };
    return { input, output };
}




function tryLoadFiles() {
    const trainFile = trainFileInput.files[0];
    const testFile = testFileInput.files[0];

    if (trainFile) {
        parseCSVFile(trainFile, (rows, err) => {
            if (err) {
                out.textContent = "שגיאה בקריאת train.csv: " + err;
                return;
            }
            trainRows = rows;
            log("נטענו שורות אימון: " + trainRows.length);
        });
    }

    if (testFile) {
        parseCSVFile(testFile, (rows, err) => {
            if (err) {
                out.textContent = "שגיאה בקריאת test.csv: " + err;
                return;
            }
            testRows = rows;
            log("נטענו שורות בדיקה: " + testRows.length);
        });
    }
}




trainFileInput.addEventListener("change", () => {
    out.textContent = "מוכן…";
    tryLoadFiles();
});



testFileInput.addEventListener("change", () => {
    out.textContent = "מוכן…";
    tryLoadFiles();
});




btnTrain.addEventListener("click", async () => {
    out.textContent = "מבצע אימון...\n";

    if (!trainRows) {
        log("בחר/י קודם את train.csv");
        return;
    }

    const trainingData = trainRows.map(rowToTrainingItem);

    net = new brain.NeuralNetwork({
        hiddenLayers: [6],
    });

    const stats = await net.trainAsync(trainingData, {
        iterations: 500,
        errorThresh: 0.03,
        log: false,
    });

    log("האימון הסתיים בהצלחה.");
    log("שגיאה סופית (error): " + stats.error);
    btnTest.disabled = false;
});




btnExperiments.addEventListener("click", async () => {
    out.textContent = "מריץ ניסויים (4 ו־6)...\n";

    if (!trainRows) {
        log("בחר/י קודם את train.csv");
        return;
    }
    if (!testRows) {
        log("בחר/י קודם את test.csv");
        return;
    }

    const configs = [
        { name: "hiddenLayers: [6]", layers: [6] },
        { name: "hiddenLayers: [4]", layers: [4] },
    ];

    const results = [];
    tableBody.innerHTML = "";

    for (const c of configs) {
        log("\n--- " + c.name + " ---");
        const r = await trainAndEvaluate(c.layers);

        log("שגיאה סופית (error): " + r.error);
        log(`דיוק (Accuracy): ${r.acc.toFixed(2)}%  (${r.correct}/${r.total})`);

        results.push(r);

        const row = document.createElement("tr");

        row.innerHTML = `
        <td>[${c.layers.join(",")}]</td>
        <td>${r.error.toFixed(4)}</td>
        <td>${r.acc.toFixed(2)}%</td>
        `;

        tableBody.appendChild(row);
    }

    results.sort((a, b) => b.acc - a.acc);
    const best = results[0];

    net = best.net;          // نخلي زر “בדיקה” يشتغل على الأفضل
    btnTest.disabled = false;

    log("\n✅ נבחרה הרשת הטובה ביותר להפעלה ב'בדיקה': hiddenLayers: [" + best.hiddenLayers.join(",") + "]");
});


function evaluateAccuracy(netToEval, rows) {
    let correct = 0;
    let total = 0;

    rows.forEach((row) => {
        const item = rowToTrainingItem(row);
        const predicted = netToEval.run(item.input);

        const yHat = predicted.pass >= 0.5 ? 1 : 0;
        const yTrue = item.output.pass;

        if (yHat === yTrue) correct++;
        total++;
    });

    const acc = (correct / total) * 100;
    return { acc, correct, total };
}




async function trainAndEvaluate(hiddenLayers) {
    const trainingData = trainRows.map(rowToTrainingItem);

    const localNet = new brain.NeuralNetwork({ hiddenLayers });

    const stats = await localNet.trainAsync(trainingData, {
        iterations: 500,
        errorThresh: 0.03,
        log: false,
    });

    const evalRes = evaluateAccuracy(localNet, testRows);
    return {
        net: localNet,
        hiddenLayers,
        error: stats.error,
        ...evalRes,
    };
}



btnTest.addEventListener("click", () => {
    out.textContent = "מבצע בדיקה...\n";

    if (!net) {
        log("קודם מאמנים את הרשת.");
        return;
    }
    if (!testRows) {
        log("בחר/י קודם את test.csv");
        return;
    }

    let correct = 0;
    let total = 0;

    testRows.forEach((row) => {
        const item = rowToTrainingItem(row);
        const predicted = net.run(item.input);

        const yHat = predicted.pass >= 0.5 ? 1 : 0;
        const yTrue = item.output.pass;

        if (yHat === yTrue) correct++;
        total++;
    });

    const acc = (correct / total) * 100;
    log(`דיוק (Accuracy): ${acc.toFixed(2)}%  (${correct}/${total})`);
});
