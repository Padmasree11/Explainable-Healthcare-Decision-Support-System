
let selectedRole = "";

const roleNames = {
    duty: "Duty Doctor",
    specialist: "Specialist Doctor",
    hospital: "Receiving Hospital",
    admin: "Administrator"
};

const dashboardPages = {
    duty: "duty-dashboard.html",
    specialist: "specialist-dashboard.html",
    hospital: "hospital-dashboard.html",
    admin: "admin-dashboard.html"
};

function selectRole(role, button) {

    selectedRole = role;

    document.querySelectorAll(".role-card").forEach(card => {
        card.classList.remove("active");
    });

    button.classList.add("active");

    document.getElementById("loginTitle").textContent =
        roleNames[role] + " Login";

    document.getElementById("loginMessage").textContent = "";
}

function demoLogin(event) {

    event.preventDefault();

    if (!selectedRole) {
        document.getElementById("loginMessage").textContent =
            "Please select your role.";
        return;
    }

    window.location.href = dashboardPages[selectedRole];
}

function showDemo(feature) {

    alert(feature + " - Frontend preview only.");
}

function updateStatus(id, status) {

    document.getElementById(id).textContent = status;
}

function saveOpinion(event) {

    event.preventDefault();

    const opinion = document.getElementById("opinion").value;
    const reason = document.getElementById("reason").value;

    if (!reason.trim()) {
        alert("Please enter a reason.");
        return;
    }

    document.getElementById("opinionMessage").textContent =
        "Demo opinion recorded on screen: " + opinion;

    updateStatus("reviewStatus", "Reviewed (Demo)");
}

function updateAvailability(event) {

    event.preventDefault();

    const beds = Number(document.getElementById("beds").value);
    const icu = Number(document.getElementById("icu").value);

    if (icu > beds) {
        alert("ICU beds cannot exceed total available beds.");
        return;
    }

    document.getElementById("bedCount").textContent = beds;
    document.getElementById("icuCount").textContent = icu;

    alert("Demo availability updated on screen.");
}

function respondReferral(decision) {

    const reason = document.getElementById("hospitalReason").value;

    if (decision === "Declined" && !reason.trim()) {
        alert("Please enter a reason for declining.");
        return;
    }

    updateStatus("referralStatus", decision + " (Demo)");
}
