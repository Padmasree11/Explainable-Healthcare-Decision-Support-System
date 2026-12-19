
from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
from pathlib import Path

app = Flask(__name__)

CORS(app, origins=[
    "http://127.0.0.1:5500",
    "http://localhost:5500"
])

DB_PATH = Path(__file__).resolve().parent / "hospital.db"


@app.route("/")
def home():
    return jsonify({
        "project": "Refer or Retain",
        "message": "Backend is running successfully!",
        "status": "success"
    })


@app.route("/api/patients", methods=["POST"])
def add_patient():

    data = request.get_json(silent=True)

    if not isinstance(data, dict) or not data.get("name"):
        return jsonify({
            "error": "Patient name is required"
        }), 400

    facilities = data.get("facilities", [])

    if not isinstance(facilities, list) or not all(
        isinstance(item, str) for item in facilities
    ):
        return jsonify({"error": "Invalid facilities"}), 400

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO patients
        (name, age, gender, symptoms, bp, heart_rate,
         spo2, temperature, facilities, decision)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.get("name"),
        data.get("age"),
        data.get("gender"),
        data.get("symptoms"),
        data.get("bp"),
        data.get("heartRate"),
        data.get("spo2"),
        data.get("temperature"),
        ", ".join(facilities),
        "Pending"
    ))

    patient_id = cursor.lastrowid

    conn.commit()
    conn.close()

    return jsonify({
        "status": "success",
        "message": "Patient details saved successfully",
        "patient_id": patient_id,
        "decision": "Pending clinical review"
    }), 201


@app.route("/api/patients", methods=["GET"])
def get_patients():

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row

    patients = conn.execute(
        "SELECT * FROM patients"
    ).fetchall()

    conn.close()

    return jsonify([dict(patient) for patient in patients])
@app.route("/api/patients/<int:patient_id>/decision", methods=["PUT"])
def update_decision(patient_id):
    data = request.get_json(silent=True) or {}
    decision = data.get("decision")

    if decision not in ["Refer", "Retain"]:
        return jsonify({"error": "Invalid decision"}), 400

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute(
        "UPDATE patients SET decision = ? WHERE id = ?",
        (decision, patient_id)
    )

    if cursor.rowcount == 0:
        conn.close()
        return jsonify({"error": "Patient not found"}), 404

    conn.commit()
    conn.close()

    return jsonify({
        "status": "success",
        "message": "Decision updated successfully",
        "decision": decision
    })

@app.route("/api/referrals", methods=["POST"])
def add_referral():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid data"}), 400

    patient_id = data.get("patient_id")
    hospital = data.get("hospital")
    reason = data.get("reason")

    if not isinstance(patient_id, int) or patient_id <= 0:
        return jsonify({"error": "Invalid patient ID"}), 400

    if not isinstance(hospital, str) or not hospital.strip():
        return jsonify({"error": "Hospital is required"}), 400

    if not isinstance(reason, str) or not reason.strip():
        return jsonify({"error": "Referral reason is required"}), 400

    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA foreign_keys = ON")
    cursor = conn.cursor()

    patient = cursor.execute(
        "SELECT decision FROM patients WHERE id = ?",
        (patient_id,)
    ).fetchone()

    if not patient:
        conn.close()
        return jsonify({"error": "Patient not found"}), 404

    if patient[0] != "Refer":
        conn.close()
        return jsonify({"error": "Referral decision required"}), 400

    cursor.execute("""
        INSERT INTO referrals
        (patient_id, hospital, reason, status)
        VALUES (?, ?, ?, 'Draft')
        ON CONFLICT(patient_id) DO UPDATE SET
        hospital = excluded.hospital,
        reason = excluded.reason
    """, (patient_id, hospital.strip(), reason.strip()))

    conn.commit()
    conn.close()

    return jsonify({
        "status": "success",
        "message": "Referral saved successfully"
    })


@app.route("/api/referrals", methods=["GET"])
def get_referrals():

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row

    referrals = conn.execute("""
        SELECT referrals.*, patients.name AS patient_name
        FROM referrals
        JOIN patients ON referrals.patient_id = patients.id
    """).fetchall()

    conn.close()

    return jsonify([dict(referral) for referral in referrals])


if __name__ == "__main__":
    app.run(debug=False, port=5000)
