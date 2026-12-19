
let tamil = false;

function changeLanguage() {
    tamil = !tamil;

    document.documentElement.lang = tamil ? "ta" : "en";

    document.getElementById("heading").innerHTML = tamil
        ? "சரியான சிகிச்சை.<br>சரியான இடம்.<br>சரியான நேரம்."
        : "Right Care.<br>Right Place.<br>Right Time.";

    document.getElementById("description").textContent = tamil
        ? "நோயாளிகளுக்கு சரியான மருத்துவ பரிந்துரை வழங்க உதவும் தளம்."
        : "A clinical decision support platform that helps healthcare professionals assess patients and make informed referral decisions.";

    document.getElementById("start").textContent = tamil
        ? "மதிப்பீட்டை தொடங்கவும்"
        : "Start Assessment";
}

const assessmentForm = document.getElementById("assessmentForm");

if (assessmentForm) {
    assessmentForm.addEventListener("submit", async function(event)  {

        event.preventDefault();

        const patient = {
            name: document.getElementById("patientName").value,
            age: document.getElementById("age").value,
            gender: document.getElementById("gender").value,
            symptoms: document.getElementById("symptoms").value,
            bp: document.getElementById("bp").value,
            heartRate: document.getElementById("heartRate").value,
            spo2: document.getElementById("spo2").value,
            gcs: document.getElementById("gcs")?.value || "",
pupils: document.getElementById("pupils")?.value || "",
ctStatus: document.getElementById("ctStatus")?.value || "",
ctNotes: document.getElementById("ctNotes")?.value || "",
            facilities: Array.from(
                document.querySelectorAll(".facility-list input:checked")
            ).map(item => item.value)
        };

        const button = assessmentForm.querySelector('[type="submit"]');

if (button) button.disabled = true;

try {
    const response = await fetch("http://127.0.0.1:5000/api/patients", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(patient)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Unable to save patient");
    }

    patient.id = result.patient_id;

    sessionStorage.setItem("patient", JSON.stringify(patient));
    sessionStorage.removeItem("decision");

    window.location.href = "result.html";

} catch (error) {
    alert("Unable to save patient: " + error.message);
} finally {
    if (button) button.disabled = false;
}
    });
}

if (document.getElementById("rName")) {

    const patient = JSON.parse(sessionStorage.getItem("patient"));

    if (patient) {
        document.getElementById("rName").textContent = patient.name;
        document.getElementById("rAge").textContent = patient.age;
        document.getElementById("rGender").textContent = patient.gender;
        document.getElementById("rSymptoms").textContent = patient.symptoms;

        document.getElementById("rBP").textContent =
            patient.bp || "Not entered";

        document.getElementById("rHeart").textContent =
            patient.heartRate ? patient.heartRate + " bpm" : "Not entered";

        document.getElementById("rSpo2").textContent =
            patient.spo2 ? patient.spo2 + "%" : "Not entered";

        document.getElementById("rTemp").textContent =
            patient.temperature ? patient.temperature + " °C" : "Not entered";

        document.getElementById("rFacilities").textContent =
            patient.facilities.join(", ") || "None selected";

    } else {
        window.location.href = "assessment.html";
    }
}

async function saveDecision(decision) {

    const patient = JSON.parse(
        sessionStorage.getItem("patient")
    );

    if (!patient || !patient.id) {
        alert("Please create a new patient assessment.");
        return;
    }

    const buttons = document.querySelectorAll(
        ".retain-btn, .refer-btn"
    );

    buttons.forEach(button => button.disabled = true);

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/api/patients/${patient.id}/decision`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    decision: decision
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error);
        }

        sessionStorage.setItem("decision", decision);

        if (decision === "Refer") {
            window.location.href = "referral.html";
        } else {
            document.getElementById("decisionMessage")
                .textContent = "Retain decision saved successfully!";
        }

    } catch (error) {
        alert("Unable to save decision: " + error.message);
    } finally {
        buttons.forEach(button => button.disabled = false);
    }
}

function retainPatient() {
    saveDecision("Retain");
}

function referPatient() {
    saveDecision("Refer");
}

// Hospital Referral Page

const referralForm = document.getElementById("referralForm");

if (referralForm) {

    const patient = JSON.parse(sessionStorage.getItem("patient"));

    if (!patient) {

        window.location.href = "assessment.html";

    } else {

        document.getElementById("refName").textContent = patient.name;
        document.getElementById("refAge").textContent = patient.age;
        document.getElementById("refSymptoms").textContent = patient.symptoms;

        referralForm.addEventListener("submit", async function(event) {
            event.preventDefault();

            const hospital = document.querySelector(
                'input[name="hospital"]:checked'
            ).value;

            const reason = document.getElementById("referralReason").value;

            const referral = {
                patientName: patient.name,
                hospital: hospital,
                reason: reason,
                status: "Draft"
            };

            
try {
    const response = await fetch(
        "http://127.0.0.1:5000/api/referrals",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                patient_id: patient.id,
                hospital: hospital,
                reason: reason
            })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error);
    }

    sessionStorage.setItem(
        "referral",
        JSON.stringify(referral)
    );

    alert("Referral saved successfully!");

} catch (error) {
    alert("Unable to save referral: " + error.message);
    return;
}

            document.getElementById("summaryName").textContent = patient.name;
            document.getElementById("summaryHospital").textContent = hospital;
            document.getElementById("summaryReason").textContent = reason;

            document.getElementById("referralSummary").hidden = false;

            document.getElementById("referralSummary").scrollIntoView({
                behavior: "smooth"
            });

        });
    }
}
if (document.getElementById("patientTable")) {
    let patients = [];

    const table = document.getElementById("patientTable");
    const search = document.getElementById("searchPatient");
    const message = document.getElementById("historyMessage");

    function displayPatients(records) {
        table.innerHTML = "";

        records.forEach(patient => {
            const row = document.createElement("tr");

            const values = [
                patient.id,
                patient.name,
                patient.age,
                patient.gender,
                patient.symptoms,
                patient.decision
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "-";
                row.appendChild(cell);
            });

            table.appendChild(row);
        });

        message.textContent = records.length
            ? ""
            : "No patient records found.";
    }

    async function loadPatients() {
        message.textContent = "Loading patients...";

        try {
            const response = await fetch(
                "http://127.0.0.1:5000/api/patients"
            );

            if (!response.ok) {
                throw new Error("Failed to load patients");
            }

            patients = await response.json();

            document.getElementById("totalPatients").textContent =
                patients.length;

            document.getElementById("retainedPatients").textContent =
                patients.filter(p => p.decision === "Retain").length;

            document.getElementById("referredPatients").textContent =
                patients.filter(p => p.decision === "Refer").length;

            document.getElementById("pendingPatients").textContent =
                patients.filter(p =>
                    p.decision !== "Refer" &&
                    p.decision !== "Retain"
                ).length;

            displayPatients(patients);

        } catch (error) {
            message.textContent = "Unable to connect to backend.";
        }
    }

    search.addEventListener("input", function () {
        const keyword = search.value.toLowerCase();

        const filtered = patients.filter(patient =>
            patient.name.toLowerCase().includes(keyword)
        );

        displayPatients(filtered);
    });

    loadPatients();
}
if (document.getElementById("assessmentFindings")) {

    const patientData = JSON.parse(
        sessionStorage.getItem("patient") || "null"
    );

    const findings = document.getElementById("assessmentFindings");
    const missing = document.getElementById("missingInformation");
    const facility = document.getElementById("facilityStatus");
    const status = document.getElementById("assessmentStatus");

    findings.innerHTML = "";
    missing.innerHTML = "";

    function addItem(element, message) {
        const li = document.createElement("li");
        li.textContent = message;
        element.appendChild(li);
    }

    if (patientData) {

        const fields = {
    name: "Patient name",
    age: "Age",
    gender: "Gender",
    symptoms: "Symptoms",
    bp: "Blood pressure",
    heartRate: "Heart rate",
    spo2: "Oxygen saturation",
    temperature: "Temperature",
    gcs: "Glasgow Coma Scale",
    pupils: "Pupil response",
    ctStatus: "CT scan status"
};

        let missingCount = 0;

        for (const key in fields) {
            const value = patientData[key];

            if (value == null || String(value).trim() === "") {
                addItem(missing, fields[key] + " is missing");
                missingCount++;
            } else {
                addItem(findings, fields[key] + " recorded");
            }
        }

        if (missingCount === 0) {
            addItem(missing, "All required patient fields are filled.");
        }

        const facilities = patientData.facilities;

        facility.textContent =
            Array.isArray(facilities) && facilities.length > 0
            ? facilities.join(", ")
            : "No facilities selected.";

        status.textContent = missingCount === 0
            ? "Ready for Clinical Review"
            : "Incomplete Assessment";

    } else {
        addItem(findings, "No patient information found.");
        addItem(missing, "Complete a new assessment.");
        facility.textContent = "Not available.";
        status.textContent = "Assessment Required";
    }
}