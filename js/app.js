function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem("skillpassUser")) || null;
    } catch (error) {
        return null;
    }
}

function ensureLoggedIn() {
    const protectedPages = [
        "dashboard.html",
        "profile.html",
        "skills.html",
        "evidence.html",
        "portfolio.html",
        "role-readiness.html",
        "skill-gaps.html",
        "recommendations.html",
        "resume-analyzer.html",
        "interview-prep.html",
        "digital-passport.html",
        "settings.html"
    ];

    const currentPage = window.location.pathname.split("/").pop();
    const authPages = ["login.html", "register.html"];

    const savedUser = getStoredUser();
    const loggedIn = localStorage.getItem("skillpassLoggedIn") === "true";

    if (authPages.includes(currentPage)) {
        if (loggedIn && savedUser && savedUser.id) {
            window.location.href = "dashboard.html";
        }
        return;
    }

    if (!protectedPages.includes(currentPage)) {
        return;
    }

    if (!loggedIn || !savedUser || !savedUser.id) {
        window.location.href = "login.html";
    }
}

ensureLoggedIn();

// The frontend can be hosted independently (for example by Live Server),
// while the Express API runs on port 3000.

const publicMenuButton = document.getElementById("publicMenuButton");
const publicNav = document.getElementById("publicNav");
if (publicMenuButton && publicNav) {
    publicMenuButton.addEventListener("click", () => {
        const open = publicNav.classList.toggle("open");
        publicMenuButton.setAttribute("aria-expanded", String(open));
        if (open) publicNav.querySelector("a")?.focus();
    });
    publicNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            publicNav.classList.remove("open");
            publicMenuButton.setAttribute("aria-expanded", "false");
        });
    });
}

document.addEventListener("submit", function(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id === "loginForm" || form.id === "registerForm") return;
    const submitButton = form.querySelector('button[type="submit"]');
    if (!submitButton || submitButton.disabled) return;
    submitButton.disabled = true;
    window.setTimeout(() => {
        submitButton.disabled = false;
    }, 1200);
}, true);

// =========================
// REGISTER
// =========================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();
        const submitButton = registerForm.querySelector('button[type="submit"]');
        if (submitButton && submitButton.disabled) return;

        const name = document.getElementById("name").value.trim();

        const email = document.getElementById("email").value.trim();

        const password = document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const message =
            document.getElementById("registerMessage");


        if (password !== confirmPassword) {

            message.innerHTML =
                `<div class="error-message">
                    Passwords do not match.
                </div>`;
            document.getElementById("confirmPassword").focus();

            return;
        }


        if (password.length < 6) {

            message.innerHTML =
                `<div class="error-message">
                    Password must contain at least 6 characters.
                </div>`;
            document.getElementById("password").focus();

            return;
        }

        try {
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Creating account...";
            }
            message.innerHTML = "";

            const response = await fetch("http://localhost:3000/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.innerHTML =
                    `<div class="error-message">
                        ${data.message || "Registration failed."}
                    </div>`;
                return;
            }

            localStorage.setItem(
                "skillpassUser",
                JSON.stringify({
                    id: data.user.id,
                    name: data.user.name,
                    email: data.user.email
                })
            );

            message.innerHTML =
                `<div class="success-message">
                    Account created successfully!
                    Redirecting to login...
                </div>`;

            setTimeout(function() {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {
            message.innerHTML =
                `<div class="error-message">
                    Unable to connect to the server. Please try again.
                </div>`;
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Create Account";
            }
        }

    });

}


// =========================
// LOGIN
// =========================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();
        const submitButton = loginForm.querySelector('button[type="submit"]');
        if (submitButton && submitButton.disabled) return;


        const email =
            document.getElementById("loginEmail").value.trim();

        const password =
            document.getElementById("loginPassword").value;


        const message =
            document.getElementById("loginMessage");

        try {
            if (!email || !password) {
                message.innerHTML = `<div class="error-message" role="alert">Enter both your email and password.</div>`;
                (!email ? document.getElementById("loginEmail") : document.getElementById("loginPassword")).focus();
                return;
            }
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Signing in...";
            }
            message.innerHTML = "";

            const response = await fetch("http://localhost:3000/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.innerHTML =
                    `<div class="error-message">
                        ${data.message || "Incorrect email or password."}
                    </div>`;
                return;
            }

            localStorage.setItem(
                "skillpassLoggedIn",
                "true"
            );

            localStorage.setItem(
                "skillpassUser",
                JSON.stringify(data.user)
            );

            message.innerHTML =
                `<div class="success-message">
                    Login successful! Redirecting...
                </div>`;

            setTimeout(function() {
                window.location.href = "dashboard.html";
            }, 1000);

        } catch (error) {
            message.innerHTML =
                `<div class="error-message">
                    Unable to connect to the server. Please try again.
                </div>`;
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Login";
            }
        }

    });

}

// =========================
// DASHBOARD
// =========================

const dashboardPage =
    document.getElementById("dashboardRoleReadiness");

if (dashboardPage) {

    const savedUser = getStoredUser();
    let dashboardSkillsChart = null;

    function getStoredArray(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(value) ? value : [];
        } catch (error) {
            console.warn(`Unable to read ${key} from local storage.`, error);
            return [];
        }
    }

    function getRoleReadiness(roleName, skills) {
        const requirements = {
            "Java Developer": ["Java", "SQL", "Git & GitHub", "Spring Boot", "REST API"],
            "Web Developer": ["HTML & CSS", "JavaScript", "SQL", "Git & GitHub", "REST API"],
            "Data Analyst": ["Python", "SQL", "Excel", "Power BI"],
            "Frontend Developer": ["HTML & CSS", "JavaScript", "Git & GitHub", "React"]
        };
        const matchedRole = Object.keys(requirements).find(
            (name) => name.toLowerCase() === String(roleName || "").trim().toLowerCase()
        ) || "Java Developer";

        return {
            roleName: matchedRole,
            readiness: calculateRoleReadiness(requirements[matchedRole], skills).readiness
        };
    }

    function updateDashboardMetrics(roleMetricsOverride) {
        const user = getStoredUser() || {};
        const skills = getStoredArray("skillpassSkills");
        const evidence = getStoredArray("skillpassEvidence");

        const profileCompletion = document.getElementById("dashboardProfileCompletion");
        const profileProgress = document.getElementById("dashboardProfileProgress");
        const skillConfidence = document.getElementById("dashboardSkillConfidence");
        const skillProgress = document.getElementById("dashboardSkillProgress");
        const portfolioStrength = document.getElementById("dashboardPortfolioStrength");
        const portfolioProgress = document.getElementById("dashboardPortfolioProgress");
        const roleReadinessElement = document.getElementById("dashboardRoleReadiness");
        const roleProgress = document.getElementById("dashboardRoleProgress");
        const roleNameElement = document.getElementById("dashboardTargetRole");
        const verifiedEvidence = document.getElementById("dashboardVerifiedEvidence");
        const verifiedCount = document.getElementById("dashboardVerifiedCount");
        const pendingCount = document.getElementById("dashboardPendingCount");

        const completionFields = [
            user?.name,
            user?.email,
            user?.phone,
            user?.location,
            user?.college,
            user?.degree,
            user?.year,
            user?.targetRole,
            user?.bio,
            user?.github
        ];

        const completed = completionFields.filter((value) => value && String(value).trim() !== "").length;
        const completionPercent = Math.round((completed / completionFields.length) * 100);

        localStorage.setItem("skillpassProfileCompletion", String(completionPercent));
        if (profileCompletion) profileCompletion.textContent = completionPercent + "%";
        if (profileProgress) profileProgress.style.width = completionPercent + "%";

        const skillAverage = skills.length
            ? Math.round(skills.reduce((total, skill) => total + (Number(skill.confidence) || 0), 0) / skills.length)
            : 0;

        if (skillConfidence) skillConfidence.textContent = skillAverage + "%";
        if (skillProgress) skillProgress.style.width = skillAverage + "%";

        const portfolioAverage = evidence.length
            ? Math.round(evidence.reduce((total, item) => total + (item.verified ? 100 : 55), 0) / evidence.length)
            : 0;

        if (portfolioStrength) portfolioStrength.textContent = portfolioAverage + "%";
        if (portfolioProgress) portfolioProgress.style.width = portfolioAverage + "%";
        const roleMetrics = roleMetricsOverride || getRoleReadiness(user.targetRole, skills);
        if (roleReadinessElement) roleReadinessElement.textContent = roleMetrics.readiness + "%";
        if (roleProgress) roleProgress.style.width = roleMetrics.readiness + "%";
        if (roleNameElement) roleNameElement.textContent = roleMetrics.roleName;

        const verifiedTotal = evidence.filter((item) => item.verified === true || item.verified === 1).length;
        const pendingTotal = Math.max(0, evidence.length - verifiedTotal);

        if (verifiedEvidence) verifiedEvidence.textContent = evidence.length;
        if (verifiedCount) verifiedCount.textContent = verifiedTotal + " Verified";
        if (pendingCount) pendingCount.textContent = pendingTotal + " Pending";
    }

    async function syncDashboardFromApi() {
        const user = getStoredUser();
        if (!user || !user.id) {
            return;
        }

        try {
            const [profileResponse, skillsResponse, evidenceResponse] = await Promise.all([
                fetch(`http://localhost:3000/api/profile/${user.id}`),
                fetch(`http://localhost:3000/api/skills/${user.id}`),
                fetch(`http://localhost:3000/api/evidence/${user.id}`)
            ]);

            if (profileResponse.ok) {
                const profile = await profileResponse.json();
                const updatedUser = {
                    ...user,
                    ...profile,
                    id: user.id,
                    targetRole: profile.targetRole || user.targetRole || ""
                };
                localStorage.setItem("skillpassUser", JSON.stringify(updatedUser));
            } else {
                console.warn("Dashboard profile sync failed:", profileResponse.status);
            }

            if (skillsResponse.ok) {
                const apiSkills = await skillsResponse.json();
                if (Array.isArray(apiSkills)) {
                    const skills = apiSkills.map((skill) => ({
                        id: skill.id,
                        name: skill.name,
                        category: skill.category,
                        level: skill.level || "Intermediate",
                        confidence: Number(skill.confidence) || 0,
                        verified: !!skill.verified
                    }));
                    localStorage.setItem("skillpassSkills", JSON.stringify(skills));
                }
            } else {
                console.warn("Dashboard skills sync failed:", skillsResponse.status);
            }

            if (evidenceResponse.ok) {
                const apiEvidence = await evidenceResponse.json();
                if (Array.isArray(apiEvidence)) {
                    const evidence = apiEvidence.map((item) => ({
                        id: item.id,
                        title: item.title,
                        type: item.type || "project",
                        skill: item.skill,
                        date: item.date || (item.created_at ? new Date(item.created_at).toISOString().split("T")[0] : ""),
                        description: item.description || "",
                        link: item.link || "",
                        verified: !!item.verified
                    }));
                    localStorage.setItem("skillpassEvidence", JSON.stringify(evidence));
                }
            } else {
                console.warn("Dashboard evidence sync failed:", evidenceResponse.status);
            }

            const syncedUser = getStoredUser() || user;
            const skills = getStoredArray("skillpassSkills");
            let roleMetrics = getRoleReadiness(syncedUser.targetRole, skills);
            try {
                const rolesResponse = await fetch("http://localhost:3000/api/roles");
                if (rolesResponse.ok) {
                    const roles = await rolesResponse.json();
                    const matchedRole = roles.find(
                        (role) => role.name.toLowerCase() === roleMetrics.roleName.toLowerCase()
                    );
                    if (matchedRole) {
                        const readinessResponse = await fetch(
                            `http://localhost:3000/api/role-readiness/${user.id}/${matchedRole.id}`
                        );
                        if (readinessResponse.ok) {
                            const result = await readinessResponse.json();
                            roleMetrics = {
                                roleName: matchedRole.name,
                                readiness: Number(result.readiness) || 0
                            };
                        } else {
                            console.warn("Dashboard role readiness sync failed:", readinessResponse.status);
                        }
                    }
                } else {
                    console.warn("Dashboard roles sync failed:", rolesResponse.status);
                }
            } catch (error) {
                console.warn("Dashboard role readiness API unavailable; using local data.", error);
            }

            updateDashboardMetrics(roleMetrics);

            if (dashboardSkillsChart) {
                const chartSkills = getStoredArray("skillpassSkills").slice(0, 6);
                dashboardSkillsChart.data.labels = chartSkills.map((skill) => skill.name || "Skill");
                dashboardSkillsChart.data.datasets[0].data = chartSkills.map(
                    (skill) => Number(skill.confidence) || 0
                );
                dashboardSkillsChart.update();
            }
        } catch (error) {
            console.warn("Dashboard API unavailable; showing saved local data.", error);
        }
    }

    // Show user information

    if (savedUser) {

        const welcomeName =
            document.getElementById("welcomeName");

        const userName =
            document.getElementById("userName");

        const userAvatar =
            document.getElementById("userAvatar");


        if (welcomeName) {
            welcomeName.textContent =
                savedUser.name;
        }


        if (userName) {
            userName.textContent =
                savedUser.name;
        }


        if (userAvatar) {

            const initials =
                savedUser.name
                    .split(" ")
                    .map(word => word[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase();

            userAvatar.textContent = initials;
        }

    }

    updateDashboardMetrics();

    // =========================
    // SKILLS CHART
    // =========================

    const chartElement =
        document.getElementById("skillsChart");


    if (chartElement) {

        const skillChartData = JSON.parse(localStorage.getItem("skillpassSkills") || "[]");
        const chartLabels = skillChartData.slice(0, 6).map((skill) => skill.name || "Skill");
        const chartValues = skillChartData.slice(0, 6).map((skill) => Number(skill.confidence) || 0);

        dashboardSkillsChart = new Chart(chartElement, {

            type: "radar",

            data: {

                labels: chartLabels.length ? chartLabels : [
                    "Java",
                    "SQL",
                    "HTML/CSS",
                    "JavaScript",
                    "Git",
                    "Python"
                ],

                datasets: [

                    {
                        label: "Skill Confidence",

                        data: chartValues.length ? chartValues : [
                            92,
                            88,
                            91,
                            75,
                            80,
                            68
                        ],

                        borderWidth: 2,

                        pointRadius: 4,

                        fill: true
                    }

                ]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                scales: {

                    r: {

                        min: 0,

                        max: 100,

                        ticks: {
                            stepSize: 20
                        }

                    }

                },

                plugins: {

                    legend: {
                        display: false
                    }

                }

            }

        });

    }

    window.addEventListener("load", function() {
        updateDashboardMetrics();
        syncDashboardFromApi();
    });


    // =========================
    // MOBILE MENU
    // =========================

    const mobileMenuButton =
        document.getElementById("mobileMenuButton");

    const sidebar =
        document.querySelector(".sidebar");


    if (mobileMenuButton && sidebar) {
        let backdrop = document.querySelector(".sidebar-backdrop");
        if (!backdrop) {
            backdrop = document.createElement("button");
            backdrop.type = "button";
            backdrop.className = "sidebar-backdrop";
            backdrop.setAttribute("aria-label", "Close navigation");
            document.body.appendChild(backdrop);
        }
        const setMenuOpen = (open) => {
            sidebar.classList.toggle("open", open);
            backdrop.classList.toggle("show", open);
            document.body.classList.toggle("menu-open", open);
            mobileMenuButton.setAttribute("aria-expanded", String(open));
            if (open) sidebar.querySelector("a")?.focus();
        };
        mobileMenuButton.setAttribute("aria-controls", "app-sidebar");
        mobileMenuButton.setAttribute("aria-expanded", "false");
        sidebar.id = "app-sidebar";
        mobileMenuButton.addEventListener("click", () => setMenuOpen(!sidebar.classList.contains("open")));
        backdrop.addEventListener("click", () => setMenuOpen(false));
        sidebar.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && sidebar.classList.contains("open")) {
                setMenuOpen(false);
                mobileMenuButton.focus();
            }
        });
    }


    // =========================
    // LOGOUT
    // =========================

    const logoutButton =
        document.getElementById("logoutButton");


    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            function(event) {

                event.preventDefault();

                localStorage.removeItem(
                    "skillpassLoggedIn"
                );

                window.location.href =
                    "../index.html";

            }
        );

    }

}

// =========================
// PROFILE PAGE
// =========================

const profileForm =
    document.getElementById("profileForm");

async function loadProfileFromApi() {

    const savedUser =
        JSON.parse(
            localStorage.getItem("skillpassUser")
        ) || {};

    if (!savedUser || !savedUser.id) {
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:3000/api/profile/${savedUser.id}`
        );

        if (!response.ok) {
            return;
        }

        const profile = await response.json();

        if (!profile) {
            return;
        }

        document.getElementById("profileFullName").value =
            profile.name || savedUser.name || "";

        document.getElementById("profileEmail").value =
            profile.email || savedUser.email || "";

        document.getElementById("profilePhone").value =
            profile.phone || "";

        document.getElementById("profileLocation").value =
            profile.location || "";

        document.getElementById("profileCollege").value =
            profile.college || "";

        document.getElementById("profileDegree").value =
            profile.degree || "BSc Information Technology";

        document.getElementById("profileYear").value =
            profile.year || "";

        document.getElementById("profileRole").value =
            profile.targetRole || "";

        document.getElementById("profileBio").value =
            profile.bio || "";

        document.getElementById("profileGithub").value =
            profile.github || "";

        document.getElementById("profileLinkedin").value =
            profile.linkedin || "";

        const mergedUser = {
            ...savedUser,
            ...profile,
            id: savedUser.id,
            name: profile.name || savedUser.name || "",
            email: profile.email || savedUser.email || "",
            targetRole: profile.targetRole || "",
            degree: profile.degree || "BSc Information Technology"
        };

        localStorage.setItem(
            "skillpassUser",
            JSON.stringify(mergedUser)
        );

        updateProfileDisplay(mergedUser);
        updateProfileCompletion();

    } catch (error) {
        console.log("Profile API unavailable, using local data.");
    }
}

if (profileForm) {

    const savedUser =
        JSON.parse(
            localStorage.getItem("skillpassUser")
        );

    if (savedUser) {

        document.getElementById("profileFullName").value =
            savedUser.name || "";

        document.getElementById("profileEmail").value =
            savedUser.email || "";

        document.getElementById("profilePhone").value =
            savedUser.phone || "";

        document.getElementById("profileLocation").value =
            savedUser.location || "";

        document.getElementById("profileCollege").value =
            savedUser.college || "";

        document.getElementById("profileDegree").value =
            savedUser.degree || "BSc Information Technology";

        document.getElementById("profileYear").value =
            savedUser.year || "";

        document.getElementById("profileRole").value =
            savedUser.targetRole || "";

        document.getElementById("profileBio").value =
            savedUser.bio || "";

        document.getElementById("profileGithub").value =
            savedUser.github || "";

        document.getElementById("profileLinkedin").value =
            savedUser.linkedin || "";

        updateProfileDisplay(savedUser);

    }

    loadProfileFromApi();

    profileForm.addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();

            const user =
                JSON.parse(
                    localStorage.getItem("skillpassUser")
                ) || {};

            const profilePayload = {
                name: document.getElementById("profileFullName").value.trim(),
                email: document.getElementById("profileEmail").value.trim(),
                phone: document.getElementById("profilePhone").value.trim(),
                location: document.getElementById("profileLocation").value.trim(),
                college: document.getElementById("profileCollege").value.trim(),
                degree: document.getElementById("profileDegree").value.trim(),
                year: document.getElementById("profileYear").value,
                target_role: document.getElementById("profileRole").value,
                bio: document.getElementById("profileBio").value.trim(),
                github: document.getElementById("profileGithub").value.trim(),
                linkedin: document.getElementById("profileLinkedin").value.trim(),
                profile_completion: 0
            };

            user.name = profilePayload.name;
            user.email = profilePayload.email;
            user.phone = profilePayload.phone;
            user.location = profilePayload.location;
            user.college = profilePayload.college;
            user.degree = profilePayload.degree;
            user.year = profilePayload.year;
            user.targetRole = profilePayload.target_role;
            user.bio = profilePayload.bio;
            user.github = profilePayload.github;
            user.linkedin = profilePayload.linkedin;

            localStorage.setItem(
                "skillpassUser",
                JSON.stringify(user)
            );

            const snapshotEducation =
                document.getElementById("snapshotEducation");

            const snapshotRole =
                document.getElementById("snapshotRole");

            if (snapshotEducation) {
                snapshotEducation.textContent =
                    user.degree || "Not Set";
            }

            if (snapshotRole) {
                snapshotRole.textContent =
                    user.targetRole || "Not Set";
            }

            updateProfileDisplay(user);
            updateProfileCompletion();

            const messageElement = document.getElementById("profileMessage");

            if (user.id) {
                try {
                    const response = await fetch(
                        `http://localhost:3000/api/profile/${user.id}`,
                        {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify(profilePayload)
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        if (messageElement) {
                            messageElement.innerHTML =
                                `<div class="error-message">
                                    ${data.message || "Profile could not be saved."}
                                </div>`;
                        }
                        return;
                    }

                    if (messageElement) {
                        messageElement.innerHTML =
                            `<div class="success-message">
                                Profile saved successfully!
                            </div>`;
                    }

                    localStorage.setItem(
                        "skillpassProfileCompletion",
                        String(
                            document.getElementById("profilePercentage")?.textContent?.replace("%", "") || 0
                        )
                    );

                } catch (error) {
                    if (messageElement) {
                        messageElement.innerHTML =
                            `<div class="success-message">
                                Profile saved locally. API sync unavailable.
                            </div>`;
                    }
                }
            } else {
                if (messageElement) {
                    messageElement.innerHTML =
                        `<div class="success-message">
                            Profile saved successfully!
                        </div>`;
                }
            }

        }
    );

}

// ========================================
// PROFILE COMPLETION
// ========================================

function updateProfileCompletion() {

    const fields = [
        "profileFullName",
        "profileEmail",
        "profilePhone",
        "profileLocation",
        "profileCollege",
        "profileDegree",
        "profileYear",
        "profileRole",
        "profileBio",
        "profileGithub"
    ];

    let filledFields = 0;

    fields.forEach(function(id) {

        const field = document.getElementById(id);

        if (field && field.value.trim() !== "") {
            filledFields++;
        }

    });

    const percentage =
        Math.round(
            (filledFields / fields.length) * 100
        );

    const percentageElement =
        document.getElementById("profilePercentage");

    const progressElement =
        document.getElementById("profileProgress");

    if (percentageElement) {
        percentageElement.textContent =
            percentage + "%";
    }

    if (progressElement) {
        progressElement.style.width =
            percentage + "%";
    }

    const messageElement =
    document.getElementById(
        "profileCompletionMessage"
    );

if (messageElement) {

    if (percentage < 50) {

        messageElement.textContent =
            "Complete more profile details to improve your SkillPass profile.";

    } else if (percentage < 80) {

        messageElement.textContent =
            "Good progress! Add a few more details to complete your profile.";

    } else if (percentage < 100) {

        messageElement.textContent =
            "Almost there! Complete the remaining details.";

    } else {

        messageElement.textContent =
            "🎉 Your SkillPass profile is complete!";

    }

}
const strengthElement =
        document.getElementById("profileStrength");

    if (strengthElement) {

        if (percentage < 50) {

            strengthElement.textContent =
                "Profile Strength: Incomplete";

        } else if (percentage < 80) {

            strengthElement.textContent =
                "Profile Strength: Developing";

        } else if (percentage < 100) {

            strengthElement.textContent =
                "Profile Strength: Strong";

        } else {

            strengthElement.textContent =
                "Profile Strength: Complete";

        }

    }

    const snapshotStatus =
    document.getElementById("snapshotStatus");

if (snapshotStatus) {

    if (percentage < 50) {

        snapshotStatus.textContent =
            "Needs Completion";

    } else if (percentage < 80) {

        snapshotStatus.textContent =
            "Developing";

    } else if (percentage < 100) {

        snapshotStatus.textContent =
            "Strong";

    } else {

        snapshotStatus.textContent =
            "Complete";

    }

}

}

updateProfileCompletion();

function updateProfileDisplay(user) {

    const name =
        user.name || "User";


    const initials =
        name
            .split(" ")
            .map(word => word[0])
            .join("")
            .substring(0, 2)
            .toUpperCase();


    const profileName =
        document.getElementById("profileName");

    const profileAvatar =
        document.getElementById("profileAvatar");

    const userName =
        document.getElementById("userName");

    const userAvatar =
        document.getElementById("userAvatar");

    const profileEducation =
        document.getElementById(
            "profileEducation"
        );


    if (profileName)
        profileName.textContent = name;


    if (profileAvatar)
        profileAvatar.textContent = initials;


    if (userName)
        userName.textContent = name;


    if (userAvatar)
        userAvatar.textContent = initials;


    if (profileEducation)
        profileEducation.textContent =
            user.degree ||
            "BSc Information Technology";

}

// =========================
// SKILLS PASSPORT
// =========================

const skillsGrid =
    document.getElementById("skillsGrid");


if (skillsGrid) {


    let skills =
        JSON.parse(
            localStorage.getItem("skillpassSkills")
        );

    async function syncSkillsFromApi() {

        const user =
            JSON.parse(
                localStorage.getItem("skillpassUser")
            ) || {};

        if (!user.id) {
            return;
        }

        try {

            const response = await fetch(
                `http://localhost:3000/api/skills/${user.id}`
            );

            if (!response.ok) {
                return;
            }

            const apiSkills = await response.json();

            if (!Array.isArray(apiSkills) || apiSkills.length === 0) {
                return;
            }

            skills = apiSkills.map(function(item) {
                return {
                    id: item.id,
                    name: item.name,
                    category: item.category,
                    level: item.level || "Intermediate",
                    confidence: Number(item.confidence) || 0,
                    verified: !!item.verified
                };
            });

            localStorage.setItem(
                "skillpassSkills",
                JSON.stringify(skills)
            );

            displaySkills();

        } catch (error) {
            console.log("Skills API unavailable, using local storage.");
        }
    }


    // Demo skills for first visit

    if (!skills) {

        skills = [

            {
                name: "Java",
                category: "programming",
                level: "Advanced",
                confidence: 92,
                verified: true
            },

            {
                name: "Python",
                category: "programming",
                level: "Intermediate",
                confidence: 68,
                verified: true
            },

            {
                name: "SQL",
                category: "database",
                level: "Advanced",
                confidence: 88,
                verified: true
            },

            {
                name: "HTML & CSS",
                category: "web",
                level: "Advanced",
                confidence: 91,
                verified: true
            },

            {
                name: "JavaScript",
                category: "web",
                level: "Intermediate",
                confidence: 75,
                verified: false
            },

            {
                name: "Git & GitHub",
                category: "tools",
                level: "Intermediate",
                confidence: 80,
                verified: true
            }

        ];


        localStorage.setItem(
            "skillpassSkills",
            JSON.stringify(skills)
        );

    }

    // ========================================
// CALCULATE SKILL CONFIDENCE FROM EVIDENCE
// ========================================

function calculateEvidenceConfidence(skillName) {

    const evidence =
        JSON.parse(
            localStorage.getItem("skillpassEvidence")
        ) || [];


    // Find evidence connected to this skill

    const skillEvidence =
        evidence.filter(
            item =>
                item.skill.toLowerCase() ===
                skillName.toLowerCase()
        );


    // No evidence

    if (skillEvidence.length === 0) {

        return {
            confidence: 0,
            verified: false,
            evidenceCount: 0
        };

    }


    // Calculate confidence

    let confidence = 40;


    // Each evidence item adds confidence

    confidence +=
        skillEvidence.length * 10;


    // Verified evidence gets extra weight

    const verifiedEvidence =
        skillEvidence.filter(
            item => item.verified
        );


    confidence +=
        verifiedEvidence.length * 10;


    // Evidence link gives additional strength

    const linkedEvidence =
        skillEvidence.filter(
            item => item.link
        );


    confidence +=
        linkedEvidence.length * 5;


    // Maximum confidence = 100

    if (confidence > 100) {
        confidence = 100;
    }


    return {

        confidence: confidence,

        verified:
            verifiedEvidence.length > 0,

        evidenceCount:
            skillEvidence.length

    };

}

// ========================================
// SHOW EVIDENCE FOR SELECTED SKILL
// ========================================

function showSkillEvidence(skillName) {

    const modal =
        document.getElementById(
            "skillEvidenceModal"
        );

    const title =
        document.getElementById(
            "selectedSkillName"
        );

    const content =
        document.getElementById(
            "skillEvidenceContent"
        );


    if (!modal || !content) {
        return;
    }


    title.textContent =
        skillName;


    const evidence =
        JSON.parse(
            localStorage.getItem(
                "skillpassEvidence"
            )
        ) || [];


    const skillEvidence =
        evidence.filter(
            item =>
                item.skill.toLowerCase() ===
                skillName.toLowerCase()
        );


    if (skillEvidence.length === 0) {

        content.innerHTML = `

            <div class="empty-evidence">

                <strong>
                    No Evidence Yet
                </strong>

                Add evidence for
                ${skillName}
                to increase your confidence.

            </div>

        `;

    }
    else {

        content.innerHTML = "";


        skillEvidence.forEach(
            function(item) {

                const evidenceCard =
                    document.createElement(
                        "div"
                    );


                evidenceCard.className =
                    "skill-evidence-item";


                evidenceCard.innerHTML = `

                    <div class="skill-evidence-icon">
                        ${
                            item.type === "project"
                            ? "💻"
                            : "📄"
                        }
                    </div>


                    <div class="skill-evidence-details">

                        <strong>
                            ${item.title}
                        </strong>


                        <span>
                            ${item.type}
                        </span>


                        <p>
                            ${item.description}
                        </p>


                        <small>

                            ${
                                item.verified
                                ? "✓ AI Verified"
                                : "⏳ Pending Validation"
                            }

                        </small>

                    </div>

                `;


                content.appendChild(
                    evidenceCard
                );

            }
        );

    }


    modal.classList.add("show");

}

    function displaySkills(filter = "all") {

        skillsGrid.innerHTML = "";


        const filteredSkills =
            filter === "all"
                ? skills
                : skills.filter(
                    skill =>
                        skill.category === filter
                );


        if (filteredSkills.length === 0) {

            skillsGrid.innerHTML = `
                <div class="empty-state">
                    No skills found in this category.
                </div>
            `;

            return;
        }


        filteredSkills.forEach(
            function(skill, index) {


        // Get evidence-based confidence

        const evidenceResult =
            calculateEvidenceConfidence(
                skill.name
            );


        // Use evidence confidence
        // when evidence exists

        if (evidenceResult.evidenceCount > 0) {

            skill.confidence =
                evidenceResult.confidence;

            skill.verified =
                evidenceResult.verified;

        }


        const card =
            document.createElement("div");


                card.className =
                    "skill-card";

                    card.style.cursor = "pointer";

                    card.addEventListener(
                     "click",
                    function() {

                        showSkillEvidence(skill.name);

                    }
                );


                card.innerHTML = `

                    <div class="skill-card-header">

                        <h3>
                            ${skill.name}
                        </h3>

                        <span>
                            ${skill.verified ? "✓" : "!"}
                        </span>

                    </div>


                    <div class="skill-category">

                        ${skill.category}

                    </div>


                    <div class="skill-confidence">

                        <span>
                            AI Confidence
                        </span>

                        <strong>
                            ${skill.confidence}%
                        </strong>

                    </div>


                    <div class="skill-progress">

                        <div
                            style="width:${skill.confidence}%">
                        </div>

                    </div>


                    <div class="skill-bottom">

                        <span class="skill-level">

                            ${skill.level}

                        </span>


                        <span
                            class="skill-status ${
                                skill.verified
                                    ? "skill-verified"
                                    : "skill-unverified"
                            }">

                            ${
                                skill.verified
                                    ? "✓ Verified"
                                    : "Needs Evidence"
                            }

                        </span>

                    </div>

                `;


                skillsGrid.appendChild(card);

            }
        );

        localStorage.setItem(
            "skillpassSkills",
            JSON.stringify(skills)
        );

        updateSkillCounts();

    }


    function updateSkillCounts() {

        const total =
            document.getElementById(
                "totalSkills"
            );

        const verified =
            document.getElementById(
                "verifiedSkills"
            );


        if (total)
            total.textContent =
                skills.length;


        if (verified)
            verified.textContent =
                skills.filter(
                    skill => skill.verified
                ).length;

    }


    syncSkillsFromApi();
    displaySkills();


    // FILTER

    const skillFilter =
        document.getElementById(
            "skillFilter"
        );


    if (skillFilter) {

        skillFilter.addEventListener(
            "change",
            function() {

                displaySkills(
                    this.value
                );

            }
        );

    }


    // =========================
    // MODAL
    // =========================

    const modal =
        document.getElementById(
            "skillModal"
        );

    const addButton =
        document.getElementById(
            "addSkillButton"
        );

    const closeButton =
        document.getElementById(
            "closeSkillModal"
        );


    if (addButton) {

        addButton.addEventListener(
            "click",
            function() {

                modal.classList.add(
                    "show"
                );

            }
        );

    }


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            function() {

                modal.classList.remove(
                    "show"
                );

            }
        );

    }


    // ADD SKILL

    const skillForm =
        document.getElementById(
            "skillForm"
        );


    if (skillForm) {

        skillForm.addEventListener(
            "submit",
            async function(event) {

                event.preventDefault();


                const name =
                    document.getElementById(
                        "newSkillName"
                    ).value.trim();


                const category =
                    document.getElementById(
                        "newSkillCategory"
                    ).value;


                const level =
                    document.getElementById(
                        "newSkillLevel"
                    ).value;


                const confidenceMap = {

                    Beginner: 30,

                    Elementary: 45,

                    Intermediate: 65,

                    Advanced: 82,

                    Expert: 95

                };


                const newSkill = {

                    name: name,

                    category: category,

                    level: level,

                    confidence:
                        confidenceMap[level],

                    verified: false

                };

                const user =
                    JSON.parse(
                        localStorage.getItem("skillpassUser")
                    ) || {};

                if (user.id) {
                    try {
                        const response = await fetch(
                            "http://localhost:3000/api/skills",
                            {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    userId: user.id,
                                    name: name,
                                    category: category,
                                    level: level,
                                    confidence: newSkill.confidence,
                                    verified: false
                                })
                            }
                        );

                        if (response.ok) {
                            const data = await response.json();
                            newSkill.id = data.skillId;
                        }
                    } catch (error) {
                        console.log("Skill save to API failed; saving locally.");
                    }
                }

                skills.push(newSkill);

                localStorage.setItem(
                    "skillpassSkills",
                    JSON.stringify(skills)
                );

                displaySkills();

                skillForm.reset();

                modal.classList.remove(
                    "show"
                );

            }
        );

    }

}


// ========================================
// EVIDENCE VAULT
// ========================================

const evidenceGrid = document.getElementById("evidenceGrid");

if (evidenceGrid) {

    async function syncEvidenceFromApi() {

        const user =
            JSON.parse(
                localStorage.getItem("skillpassUser")
            ) || {};

        if (!user.id) {
            return;
        }

        try {

            const response = await fetch(
                `http://localhost:3000/api/evidence/${user.id}`
            );

            if (!response.ok) {
                return;
            }

            const apiEvidence = await response.json();

            if (!Array.isArray(apiEvidence) || apiEvidence.length === 0) {
                return;
            }

            evidence = apiEvidence.map(function(item) {
                return {
                    id: item.id,
                    title: item.title,
                    type: item.type || "project",
                    skill: item.skill,
                    date: item.date || new Date(item.created_at).toISOString().split("T")[0],
                    description: item.description || "",
                    link: item.link || "",
                    verified: !!item.verified
                };
            });

            localStorage.setItem(
                "skillpassEvidence",
                JSON.stringify(evidence)
            );

            displayEvidence();

        } catch (error) {
            console.log("Evidence API unavailable, using local storage.");
        }
    }

    // Get saved evidence
    let evidence = JSON.parse(
        localStorage.getItem("skillpassEvidence")
    );

    // Demo evidence for first use
    if (!evidence) {

        evidence = [
            {
                title: "Online Ticket Booking System",
                type: "project",
                skill: "Java",
                date: "2026-07-15",
                description:
                    "Built a Java-based ticket booking application using OOP concepts, collections and exception handling.",
                link: "",
                verified: true
            },

            {
                title: "SQL Database Management Project",
                type: "project",
                skill: "SQL",
                date: "2026-06-20",
                description:
                    "Designed relational tables and implemented CRUD operations, joins and stored procedures.",
                link: "",
                verified: true
            },

            {
                title: "Responsive Portfolio Website",
                type: "project",
                skill: "HTML & CSS",
                date: "2026-05-12",
                description:
                    "Created a responsive personal portfolio using HTML5 and modern CSS.",
                link: "",
                verified: true
            }
        ];

        localStorage.setItem(
            "skillpassEvidence",
            JSON.stringify(evidence)
        );
    }


    // ========================================
    // DISPLAY EVIDENCE
    // ========================================

    function displayEvidence(filter = "all") {

        evidenceGrid.innerHTML = "";

        const filteredEvidence =
            filter === "all"
                ? evidence
                : evidence.filter(
                    item => item.type === filter
                );


        // Empty state

        if (filteredEvidence.length === 0) {

            evidenceGrid.innerHTML = `
                <div class="empty-evidence">

                    <strong>
                        No evidence found
                    </strong>

                    Add evidence to start building
                    your Skills Passport.

                </div>
            `;

            updateEvidenceStats();

            return;
        }


        // Create cards

        filteredEvidence.forEach(function(item) {

            let icon = "📁";

            if (item.type === "project") {
                icon = "💻";
            }

            if (item.type === "certificate") {
                icon = "🏆";
            }

            if (item.type === "internship") {
                icon = "💼";
            }

            if (item.type === "assignment") {
                icon = "📝";
            }

            if (item.type === "achievement") {
                icon = "⭐";
            }


            const card = document.createElement("div");

            card.className = "evidence-card";


            card.innerHTML = `

                <div class="evidence-card-top">

                    <div class="evidence-icon">
                        ${icon}
                    </div>

                    <span class="evidence-type">
                        ${item.type}
                    </span>

                </div>


                <h3>
                    ${item.title}
                </h3>


                <p class="evidence-card-description">
                    ${item.description}
                </p>


                <span class="evidence-skill">
                    🎯 ${item.skill}
                </span>


                ${
                    item.link
                    ?
                    `
                        <br>

                        <a
                            href="${item.link}"
                            target="_blank"
                            class="evidence-link">

                            View Evidence →

                        </a>
                    `
                    :
                    ""
                }


                <div class="evidence-card-bottom">

                    <span class="evidence-date">
                        ${item.date}
                    </span>

<div>

    ${
        item.verified
        ?
        `
        <span class="evidence-verified">
            ✓ AI Verified
        </span>
        `
        :
        `
        <button
            class="ai-validate-button"
            data-title="${item.title}">

            🤖 Validate with AI

        </button>
        `
    }

</div>

                </div>

            `;


            evidenceGrid.appendChild(card);

        });


        updateEvidenceStats();
    }



    // ========================================
    // UPDATE STATISTICS
    // ========================================

    function updateEvidenceStats() {

        const total =
            document.getElementById("totalEvidence");

        const verified =
            document.getElementById("verifiedEvidence");

        const skills =
            document.getElementById("skillsCovered");


        const uniqueSkills =
            new Set(
                evidence.map(item => item.skill)
            );


        if (total) {
            total.textContent = evidence.length;
        }


        if (verified) {

            verified.textContent =
                evidence.filter(
                    item => item.verified
                ).length;

        }


        if (skills) {
            skills.textContent =
                uniqueSkills.size;
        }

    }



    // ========================================
    // FILTER
    // ========================================

    const evidenceFilter =
        document.getElementById("evidenceFilter");


    if (evidenceFilter) {

        evidenceFilter.addEventListener(
            "change",
            function() {

                displayEvidence(this.value);

            }
        );

    }



    // ========================================
    // OPEN MODAL
    // ========================================

    const addEvidenceButton =
        document.getElementById(
            "addEvidenceButton"
        );


    const evidenceModal =
        document.getElementById(
            "evidenceModal"
        );


    if (
        addEvidenceButton &&
        evidenceModal
    ) {

        addEvidenceButton.addEventListener(
            "click",
            function() {

                evidenceModal.classList.add("show");

            }
        );

    }



    // ========================================
    // CLOSE MODAL
    // ========================================

    const closeEvidenceModal =
        document.getElementById(
            "closeEvidenceModal"
        );


    if (
        closeEvidenceModal &&
        evidenceModal
    ) {

        closeEvidenceModal.addEventListener(
            "click",
            function() {

                evidenceModal.classList.remove("show");

            }
        );

    }



    // ========================================
    // ADD NEW EVIDENCE
    // ========================================

    const evidenceForm =
        document.getElementById(
            "evidenceForm"
        );


    if (evidenceForm) {

        evidenceForm.addEventListener(
            "submit",
            async function(event) {

                event.preventDefault();


                const newEvidence = {

                    title:
                        document.getElementById(
                            "evidenceTitle"
                        ).value.trim(),


                    type:
                        document.getElementById(
                            "evidenceType"
                        ).value,


                    skill:
                        document.getElementById(
                            "evidenceSkill"
                        ).value,


                    date:
                        document.getElementById(
                            "evidenceDate"
                        ).value,


                    description:
                        document.getElementById(
                            "evidenceDescription"
                        ).value.trim(),


                    link:
                        document.getElementById(
                            "evidenceLink"
                        ).value.trim(),


                    verified: false

                };

                const user =
                    JSON.parse(
                        localStorage.getItem("skillpassUser")
                    ) || {};

                if (user.id) {
                    try {
                        const response = await fetch(
                            "http://localhost:3000/api/evidence",
                            {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    userId: user.id,
                                    title: newEvidence.title,
                                    description: newEvidence.description,
                                    type: newEvidence.type,
                                    skill: newEvidence.skill,
                                    link: newEvidence.link,
                                    verified: false
                                })
                            }
                        );

                        if (response.ok) {
                            const data = await response.json();
                            newEvidence.id = data.evidenceId;
                        }
                    } catch (error) {
                        console.log("Evidence save to API failed; saving locally.");
                    }
                }

                evidence.push(newEvidence);

                localStorage.setItem(
                    "skillpassEvidence",
                    JSON.stringify(evidence)
                );

                displayEvidence();

                evidenceForm.reset();

                evidenceModal.classList.remove(
                    "show"
                );

            }
        );

    }



    // ========================================
    // INITIAL LOAD
    // ========================================

    // ========================================
// AI EVIDENCE VALIDATION
// ========================================

evidenceGrid.addEventListener(
    "click",
    function(event) {

        const button =
            event.target.closest(
                ".ai-validate-button"
            );


        if (!button) {
            return;
        }


        const title =
            button.dataset.title;


        const item =
            evidence.find(
                evidenceItem =>
                    evidenceItem.title === title
            );


        if (!item) {
            return;
        }


        // Simulated AI analysis
        // Real AI API will be connected later.

        const descriptionLength =
            item.description.length;


        let confidence = 60;


        if (descriptionLength > 50) {
            confidence += 10;
        }


        if (descriptionLength > 100) {
            confidence += 10;
        }


        if (item.link) {
            confidence += 10;
        }


        if (item.skill) {
            confidence += 10;
        }


        if (confidence > 100) {
            confidence = 100;
        }


        let strength =
            "Needs Improvement";


        if (confidence >= 80) {
            strength = "Strong Evidence";
        }
        else if (confidence >= 65) {
            strength = "Moderate Evidence";
        }


        const validationResult = {

            confidence: confidence,

            strength: strength,

            skill: item.skill,

            type: item.type

        };


        // Save validation result

        item.verified = true;

        item.aiValidation =
            validationResult;


        localStorage.setItem(
            "skillpassEvidence",
            JSON.stringify(evidence)
        );


        // Show result

        alert(
            "🤖 AI Evidence Validation\n\n" +

            "Skill: " +
            item.skill +

            "\n\nEvidence Strength: " +
            strength +

            "\n\nConfidence Score: " +
            confidence +
            "%"

        );


        displayEvidence();

    }
);

    syncEvidenceFromApi();
    displayEvidence();

}

// ========================================
// ROLE READINESS
// ========================================

const roleSelector =
    document.getElementById("roleSelector");

const readinessResult =
    document.getElementById("readinessResult");


if (roleSelector && readinessResult) {

    // Required skills for each role

    const roleRequirements = {

       "java-developer": {

    name: "Java Developer",

    skills: [
        "Java",
        "SQL",
        "Git & GitHub",
        "Spring Boot",
        "REST API"
    ],

    recommendations: {

        "Java":
            "Practice Java OOP, collections and exception handling.",

        "SQL":
            "Practice joins, subqueries and database queries.",

        "Git & GitHub":
            "Create a GitHub project and practice Git commands.",

        "Spring Boot":
            "Learn Spring Boot and build a simple CRUD application.",

        "REST API":
            "Build a REST API project with CRUD operations."

    }

},


        "web-developer": {

            name: "Web Developer",

            skills: [
                "HTML & CSS",
                "JavaScript",
                "SQL",
                "Git & GitHub",
                "REST API"
            ]

        },


        "data-analyst": {

            name: "Data Analyst",

            skills: [
                "Python",
                "SQL",
                "Excel",
                "Power BI"
            ]

        },


        "frontend-developer": {

            name: "Frontend Developer",

            skills: [
                "HTML & CSS",
                "JavaScript",
                "Git & GitHub",
                "React"
            ]

        }

    };


    roleSelector.addEventListener(
        "change",
        async function () {

            const selectedRole =
                this.value;


            // No role selected

            if (!selectedRole) {

                readinessResult.innerHTML = `

                    <div class="empty-state">

                        <strong>
                            Select a role to begin
                        </strong>

                        Choose a target role above
                        to see your readiness score.

                    </div>

                `;

                return;

            }


            const role =
                roleRequirements[selectedRole];


            // Get user's skills

            let userSkills = [];
            try {
                const storedSkills = JSON.parse(
                    localStorage.getItem("skillpassSkills") || "[]"
                );
                userSkills = Array.isArray(storedSkills) ? storedSkills : [];
            } catch (error) {
                console.warn("Unable to read saved skills; using an empty skill list.", error);
            }

            let readinessData =
                calculateRoleReadiness(
                    role.skills,
                    userSkills
                );

            const user = getStoredUser();
            if (user && user.id) {
                try {
                    const rolesResponse = await fetch("http://localhost:3000/api/roles");
                    if (!rolesResponse.ok) {
                        throw new Error(`Role list request failed (${rolesResponse.status}).`);
                    }

                    const apiRoles = await rolesResponse.json();
                    const apiRole = apiRoles.find(
                        (item) => item.name.toLowerCase() === role.name.toLowerCase()
                    );

                    if (apiRole) {
                        const readinessResponse = await fetch(
                            `http://localhost:3000/api/role-readiness/${user.id}/${apiRole.id}`
                        );
                        if (!readinessResponse.ok) {
                            throw new Error(`Role readiness request failed (${readinessResponse.status}).`);
                        }

                        const apiReadiness = await readinessResponse.json();
                        const apiSkillResults = Array.isArray(apiReadiness.skillResults)
                            ? apiReadiness.skillResults
                            : [];

                        readinessData = {
                            readiness: Number(apiReadiness.readiness) || 0,
                            skillResults: apiSkillResults,
                            strongSkills: apiSkillResults.filter((skill) => skill.confidence >= 70),
                            missingSkills: apiSkillResults.filter((skill) => !skill.exists),
                            gapSkills: Array.isArray(apiReadiness.gapSkills)
                                ? apiReadiness.gapSkills
                                : apiSkillResults.filter((skill) => skill.confidence < 70)
                        };
                    }
                } catch (error) {
                    console.warn("Role readiness API unavailable; using saved local skills.", error);
                }
            }

            const readiness =
                readinessData.readiness;

            const skillResults =
                readinessData.skillResults;

            const strongSkills =
                readinessData.strongSkills;

            const missingSkills =
                readinessData.missingSkills;

            const gapSkills =
                readinessData.gapSkills;

            // ========================================
            // NEXT SKILL FOCUS
            // ========================================

            const nextFocusSkill =
                gapSkills.length > 0
                ? gapSkills
                    .sort(
                        (a, b) =>
                            a.confidence - b.confidence
                    )[0]
            : null;


            // Display result

            readinessResult.innerHTML = `

                <div class="readiness-header">

                    <div>

                        <p class="welcome-label">
                            ROLE ANALYSIS
                        </p>

                        <h2>
                            ${role.name}
                        </h2>

                        <p>
                            Based on your current
                            Skills Passport.
                        </p>

                    </div>


                    <div class="readiness-score">

    <strong>
        ${readiness}%
    </strong>

    <span>
        Role Readiness
    </span>

    <small>
        ${
            readiness >= 80
            ? "Ready to demonstrate your skills"
            : readiness >= 60
            ? "Good progress — keep improving"
            : "More skill development recommended"
        }
    </small>

</div>

                </div>


                <div class="readiness-progress">

                    <div
                        style="width:${readiness}%">
                    </div>

                </div>


                <div class="readiness-summary">

                    <div>

                        <strong>
                            ${strongSkills.length}
                        </strong>

                        <span>
                            Strong Skills
                        </span>

                    </div>


                    <div>

                        <strong>
                            ${missingSkills.length}
                        </strong>

                        <span>
                            Skills Missing
                        </span>

                    </div>


                    <div>

                        <strong>
                            ${role.skills.length}
                        </strong>

                        <span>
                            Required Skills
                        </span>

                    </div>

                </div>
                
                <!-- NEXT SKILL FOCUS -->

<div class="next-focus-box">

    <div>

        <strong>
            🎯 Next Focus
        </strong>

        <p>
            ${
                nextFocusSkill
                ? `Improve <strong>${nextFocusSkill.name}</strong>
                   to increase your role readiness.`
                : `🎉 Your current skills are meeting
                   the required confidence level.`
            }
        </p>

    </div>

</div>

                <div class="required-skills">

                    <h3>
                        Required Skills
                    </h3>


                    ${skillResults.map(
                        function(skill) {

                            return `

                                <div
                                    class="role-skill-item"
                                >

                                    <div>

                                        <strong>
                                            ${
                                                skill.name
                                            }
                                        </strong>

                                        <span>

                                           ${
                                                !skill.exists
                                                ? "Not Added Yet"
                                                : skill.confidence >= 80
                                                ? skill.confidence + "% • Strong"
                                                : skill.confidence >= 60
                                                ? skill.confidence + "% • Developing"
                                                : skill.confidence + "% • Needs Improvement"
                                            }

                                        </span>

                                    </div>


                                    <div>

                                        ${
    skill.exists
    ? (
        skill.verified
        ? '<span class="skill-status verified">✓ Verified</span>'
        : '<span class="skill-status needs-evidence">⚠ Needs Evidence</span>'
      )
    : '<span class="skill-status missing">✕ Missing</span>'
}

                                    </div>

                                </div>

                            `;

                        }
                    ).join("")}

                    <!-- SKILL CONFIDENCE LEGEND -->

<div class="skill-confidence-legend">

    <strong>
        Skill Confidence Levels
    </strong>

    <div class="legend-items">

        <span>
            🟢 Strong — 80%+
        </span>

        <span>
            🟡 Developing — 60–79%
        </span>

        <span>
            🔴 Needs Improvement — Below 60%
        </span>

        <span>
            ⚪ Missing — Not added
        </span>

    </div>

</div>

                </div>


 ${
    gapSkills.length > 0
    ? `

        <div class="skill-gap-box">

            <h3>
                🎯 Skill Gaps & Recommendations
            </h3>

            <p>
                These skills need improvement
                to increase your role readiness.
            </p>

            ${gapSkills.map(
                function(skill) {

                    return `

                        <div class="recommendation-card">

                            <div class="recommendation-header">

                                <strong>
                                    ${skill.name}
                                </strong>

                                <span>
                                    ${
                                        skill.exists
                                        ? skill.confidence + "% Confidence"
                                        : "Missing"
                                    }
                                </span>

                            </div>

                            <p>
                                ${
                                    role.recommendations &&
                                    role.recommendations[skill.name]
                                    ? role.recommendations[skill.name]
                                    : "Build a project and add evidence for this skill."
                                }
                            </p>

                            <div class="recommendation-actions">

    <a
        href="evidence.html"
        class="recommendation-button"
    >
        + Add Evidence
    </a>

    <a
    href="#"
    class="recommendation-button project-button"
    onclick="showProjectRecommendation('${skill.name}'); return false;"
>
    🚀 Build Project
</a>

</div>

                        </div>

                    `;

                }
            ).join("")}

        </div>

    `
    : `

        <div class="success-box">

            🎉 Your current skills meet
            the required confidence level
            for this role.

        </div>

    `
}

`;

        }

    );

}
// ========================================
// PROJECT RECOMMENDATIONS
// ========================================

function showProjectRecommendation(skillName) {

    const projects = {

        "Java": {
            title: "Student Management System",
            technology: "Java + MySQL",
            features: "OOP, CRUD operations, exception handling",
            evidence: "GitHub repository + project screenshots"
        },

        "SQL": {
            title: "Employee Database Analytics",
            technology: "SQL + MySQL",
            features: "Joins, subqueries, aggregate functions",
            evidence: "SQL queries + database screenshots"
        },

        "Git & GitHub": {
            title: "Portfolio Version Control Project",
            technology: "Git + GitHub",
            features: "Repositories, branches, commits, pull requests",
            evidence: "GitHub repository"
        },

        "Spring Boot": {
            title: "Student Management REST API",
            technology: "Java + Spring Boot + MySQL",
            features: "Create, Read, Update and Delete operations",
            evidence: "GitHub repository + API screenshots"
        },

        "REST API": {
            title: "Student Management REST API",
            technology: "Java + Spring Boot + MySQL",
            features: "CRUD endpoints, request handling and database integration",
            evidence: "GitHub repository + API testing screenshots"
        }

    };

    const project = projects[skillName];

    if (!project) {
        return;
    }

    document.getElementById(
        "projectRecommendationTitle"
    ).textContent = project.title;

    document.getElementById(
        "projectRecommendationTechnology"
    ).textContent = project.technology;

    document.getElementById(
        "projectRecommendationFeatures"
    ).textContent = project.features;

    document.getElementById(
        "projectRecommendationEvidence"
    ).textContent = project.evidence;

    const modal =
        document.getElementById(
            "projectRecommendationModal"
        );

    modal.classList.add("show");
}

// ========================================
// CLOSE PROJECT RECOMMENDATION MODAL
// ========================================

const projectRecommendationModal =
    document.getElementById(
        "projectRecommendationModal"
    );

const closeProjectRecommendationModal =
    document.getElementById(
        "closeProjectRecommendationModal"
    );

const projectRecommendationDone =
    document.getElementById(
        "projectRecommendationDone"
    );


if (
    closeProjectRecommendationModal &&
    projectRecommendationModal
) {

    closeProjectRecommendationModal.addEventListener(
        "click",
        function() {

            projectRecommendationModal.classList.remove(
                "show"
            );

        }
    );

}


if (
    projectRecommendationDone &&
    projectRecommendationModal
) {

    projectRecommendationDone.addEventListener(
        "click",
        function() {

            projectRecommendationModal.classList.remove(
                "show"
            );

        }
    );

}

// ========================================
// PROFILE PROFESSIONAL LINKS
// ========================================

const githubUrl =
    document.getElementById("githubUrl");

const linkedinUrl =
    document.getElementById("linkedinUrl");

const portfolioUrl =
    document.getElementById("portfolioUrl");


if (
    githubUrl &&
    linkedinUrl &&
    portfolioUrl
) {

    const profileForm =
        githubUrl.closest("form");


    // LOAD SAVED LINKS

    const savedLinks =
        JSON.parse(
            localStorage.getItem(
                "skillpassProfileLinks"
            )
        ) || {};


    githubUrl.value =
        savedLinks.github || "";

    linkedinUrl.value =
        savedLinks.linkedin || "";

    portfolioUrl.value =
        savedLinks.portfolio || "";


    // SAVE LINKS

    if (profileForm) {

        profileForm.addEventListener(
            "submit",
            function() {

                const profileLinks = {

                    github:
                        githubUrl.value.trim(),

                    linkedin:
                        linkedinUrl.value.trim(),

                    portfolio:
                        portfolioUrl.value.trim()

                };


                localStorage.setItem(
                    "skillpassProfileLinks",
                    JSON.stringify(profileLinks)
                );

            }
        );

    }

}

// ========================================
// DYNAMIC PROFILE COMPLETION
// ========================================

function updateProfileCompletion() {

    const profileFields = document.querySelectorAll(
        ".profile-layout input, .profile-layout select, .profile-layout textarea"
    );

    if (profileFields.length === 0) {
        return;
    }

    let completedFields = 0;

    profileFields.forEach(function(field) {

        if (field.value.trim() !== "") {
            completedFields++;
        }

    });

    const percentage =
        Math.round(
            (completedFields / profileFields.length) * 100
        );


    const profilePercentage =
        document.getElementById(
            "profilePercentage"
        );

    const profileProgress =
        document.getElementById(
            "profileProgress"
        );


    if (profilePercentage) {

        profilePercentage.textContent =
            percentage + "%";

    }


    if (profileProgress) {

        profileProgress.style.width =
            percentage + "%";

    }

}

updateProfileCompletion();

// ========================================
// DASHBOARD SKILL CONFIDENCE
// ========================================

function updateDashboardSkillConfidence() {

    const confidenceElement =
        document.getElementById("dashboardSkillConfidence");

    if (!confidenceElement) {
        return;
    }

    const skills =
        JSON.parse(
            localStorage.getItem("skillpassSkills")
        ) || [];

    if (skills.length === 0) {

        confidenceElement.textContent = "0%";
        return;

    }

    let totalConfidence = 0;

    skills.forEach(function(skill) {

        totalConfidence +=
            Number(skill.confidence) || 0;

    });

    const averageConfidence =
        Math.round(
            totalConfidence / skills.length
        );

    confidenceElement.textContent =
        averageConfidence + "%";

    const confidenceProgress =
    document.getElementById("dashboardSkillProgress");

    if (confidenceProgress) {

        confidenceProgress.style.width =
            averageConfidence + "%";

    }
}

updateDashboardSkillConfidence();

// ========================================
// DASHBOARD PROFILE COMPLETION
// ========================================

function updateDashboardProfileCompletion() {

    const completionElement =
        document.getElementById("dashboardProfileCompletion");

    if (!completionElement) {
        return;
    }

    const fields = [
        "profileFullName",
        "profileEmail",
        "profilePhone",
        "profileLocation",
        "profileCollege",
        "profileDegree",
        "profileYear",
        "profileRole",
        "profileBio",
        "profileGithub"
    ];

    let filledFields = 0;

    fields.forEach(function(id) {

        const field =
            document.getElementById(id);

        if (field && field.value.trim() !== "") {
            filledFields++;
        }

    });

    const percentage =
        Math.round(
            (filledFields / fields.length) * 100
        );

    localStorage.setItem(
    "skillpassProfileCompletion",
    percentage
    );

    completionElement.textContent =
        percentage + "%";
}

// ========================================
// DASHBOARD PROFILE COMPLETION
// ========================================

function updateDashboardProfileCompletion() {

    const completionElement =
        document.getElementById(
            "dashboardProfileCompletion"
        );

    if (!completionElement) {
        return;
    }

    const percentage =
        localStorage.getItem(
            "skillpassProfileCompletion"
        ) || 0;

    completionElement.textContent =
        percentage + "%";
}

updateDashboardProfileCompletion();

// ========================================
// DASHBOARD PORTFOLIO STRENGTH
// ========================================

function updateDashboardPortfolioStrength() {

    const portfolioElement =
        document.getElementById(
            "dashboardPortfolioStrength"
        );

    if (!portfolioElement) {
        return;
    }

    const skills =
        JSON.parse(
            localStorage.getItem("skillpassSkills")
        ) || [];

    const evidence =
        JSON.parse(
            localStorage.getItem("skillpassEvidence")
        ) || [];

    const projects =
        JSON.parse(
            localStorage.getItem("skillpassProjects")
        ) || [];

    const profileCompletion =
        Number(
            localStorage.getItem(
                "skillpassProfileCompletion"
            )
        ) || 0;

    const verifiedEvidence =
        evidence.filter(
            item => item.verified === true
        ).length;

    const skillScore =
        Math.min(
            (skills.length / 6) * 30,
            30
        );

    const evidenceScore =
        Math.min(
            (evidence.length / 5) * 20,
            20
        );

    const verifiedScore =
        evidence.length > 0
            ? (verifiedEvidence / evidence.length) * 20
            : 0;

    const profileScore =
        (profileCompletion / 100) * 20;

    const projectScore =
        Math.min(projects.length * 10, 10);

    const score =
        Math.min(
            Math.round(
                skillScore +
                evidenceScore +
                verifiedScore +
                profileScore +
                projectScore
            ),
            100
        );

    portfolioElement.textContent =
        score + "%";
}

updateDashboardPortfolioStrength();

function calculateRoleReadiness(requiredSkills, skills) {

    const normalizedSkills =
        Array.isArray(skills)
            ? skills
            : [];

    const normalizedRequiredSkills =
        Array.isArray(requiredSkills)
            ? requiredSkills
            : [];

    const skillResults =
        normalizedRequiredSkills.map(
            function(requiredSkill) {

                const userSkill =
                    normalizedSkills.find(
                        function(skill) {
                            return (
                                skill.name
                                    .toLowerCase()
                                    .trim() ===
                                requiredSkill
                                    .toLowerCase()
                                    .trim()
                            );
                        }
                    );

                if (userSkill) {
                    return {
                        name: requiredSkill,
                        confidence:
                            Number(userSkill.confidence) || 0,
                        exists: true,
                        verified:
                            !!userSkill.verified
                    };
                }

                return {
                    name: requiredSkill,
                    confidence: 0,
                    exists: false,
                    verified: false
                };
            }
        );

    const totalConfidence =
        skillResults.reduce(
            function(total, skill) {
                return total + skill.confidence;
            },
            0
        );

    const readiness =
        normalizedRequiredSkills.length > 0
            ? Math.round(
                totalConfidence /
                normalizedRequiredSkills.length
            )
            : 0;

    const strongSkills =
        skillResults.filter(
            skill => skill.confidence >= 70
        );

    const missingSkills =
        skillResults.filter(
            skill => !skill.exists
        );

    const gapSkills =
        skillResults.filter(
            skill => skill.confidence < 70
        );

    return {
        readiness,
        skillResults,
        strongSkills,
        missingSkills,
        gapSkills
    };
}

// ========================================
// DASHBOARD ROLE READINESS
// ========================================

function updateDashboardRoleReadiness() {

    const readinessElement =
        document.getElementById(
            "dashboardRoleReadiness"
        );

    if (!readinessElement) {
        return;
    }

    const skills =
        JSON.parse(
            localStorage.getItem("skillpassSkills")
        ) || [];

    const requiredSkills = [
        "Java",
        "SQL",
        "Git & GitHub",
        "Spring Boot",
        "REST API"
    ];

    const readinessData =
        calculateRoleReadiness(
            requiredSkills,
            skills
        );

    readinessElement.textContent =
        readinessData.readiness + "%";
}

updateDashboardRoleReadiness();

// ========================================
// DASHBOARD VERIFIED EVIDENCE
// ========================================

function updateDashboardVerifiedEvidence() {

    const totalElement =
        document.getElementById(
            "dashboardVerifiedEvidence"
        );

    const verifiedElement =
        document.getElementById(
            "dashboardVerifiedCount"
        );

    const pendingElement =
        document.getElementById(
            "dashboardPendingCount"
        );

    if (
        !totalElement &&
        !verifiedElement &&
        !pendingElement
    ) {
        return;
    }

    const evidence =
        JSON.parse(
            localStorage.getItem("skillpassEvidence")
        ) || [];

    const verifiedCount =
        evidence.filter(
            item => item.verified === true
        ).length;

    const pendingCount =
        evidence.length - verifiedCount;

    if (totalElement) {
        totalElement.textContent =
            evidence.length;
    }

    if (verifiedElement) {
        verifiedElement.textContent =
            verifiedCount + " Verified";
    }

    if (pendingElement) {
        pendingElement.textContent =
            pendingCount + " Pending";
    }
}

updateDashboardVerifiedEvidence();