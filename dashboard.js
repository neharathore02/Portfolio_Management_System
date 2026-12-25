// ======================================
// 1. CHECK LOGIN
// ======================================

let user = JSON.parse(localStorage.getItem("loggedInUser"));

if (!user) {

    window.location.href = "index.html";

} else {

    // ======================================
    // 2. DISPLAY USER INFORMATION
    // ======================================

    document.getElementById("userName").textContent =
        user.name || "User";

    document.getElementById("userAvatar").textContent =
        (user.name || "U").charAt(0).toUpperCase();

    // ======================================
    // 3. LOAD PROFILE DETAILS
    // ======================================

    document.getElementById("editName").value = user.name || "";
    document.getElementById("editEmail").value = user.email || "";
    document.getElementById("editCity").value = user.city || "";
    document.getElementById("editAbout").value = user.about || "";
    document.getElementById("editSkills").value = user.skills || "";

    const profilePreview =
        document.getElementById("profilePreview");

    if (user.photo) {
        profilePreview.src = user.photo;
    }

    // ======================================
    // 4. PROFILE PHOTO UPLOAD
    // ======================================

    document.getElementById("profilePhoto")
    .addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image file.");
            this.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Image must be smaller than 5 MB.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (e) {

            profilePreview.src = e.target.result;

            user.photo = e.target.result;

        };

        reader.readAsDataURL(file);

    });

    // ======================================
    // 5. SAVE PROFILE INFORMATION
    // ======================================

    document.getElementById("profileForm")
    .addEventListener("submit", function (e) {

        e.preventDefault();

        const oldEmail = user.email;

        const newName =
            document.getElementById("editName").value.trim();

        const newEmail =
            document.getElementById("editEmail").value.trim();

        const users =
            JSON.parse(localStorage.getItem("users")) || [];

        const duplicate = users.find(u =>
            u.email.toLowerCase() === newEmail.toLowerCase() &&
            u.email.toLowerCase() !== oldEmail.toLowerCase()
        );

        if (duplicate) {
            alert("This email is already registered.");
            return;
        }

        user.name = newName;
        user.email = newEmail;
        user.city =
            document.getElementById("editCity").value.trim();

        user.about =
            document.getElementById("editAbout").value.trim();

        user.skills =
            document.getElementById("editSkills").value.trim();

        localStorage.setItem(
            "loggedInUser",
            JSON.stringify(user)
        );

        const index = users.findIndex(u =>
            u.email.toLowerCase() === oldEmail.toLowerCase()
        );

        if (index !== -1) {

            users[index] = user;

            // Update old email in friends lists
            users.forEach(friend => {

                if (friend.friends) {

                    friend.friends = friend.friends.map(email =>
                        email.toLowerCase() === oldEmail.toLowerCase()
                            ? newEmail
                            : email
                    );

                }

            });

            localStorage.setItem("users", JSON.stringify(users));

        }

        document.getElementById("userName").textContent = user.name;

        document.getElementById("userAvatar").textContent =
            user.name.charAt(0).toUpperCase();

        document.getElementById("profileMessage").textContent =
            "Profile updated successfully!";

        alert("Profile saved successfully!");

        renderFriends();

    });


    // ======================================
    // 6. LIVE CLOCK
    // ======================================

    function updateClock() {

        const now = new Date();

        const time = now.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        });

        const date = now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

        document.getElementById("liveTime").textContent = time;

        document.getElementById("liveDate").textContent = date;

    }

    updateClock();

    setInterval(updateClock, 1000);


    // ======================================
    // 7. RESUME UPLOAD USING INDEXEDDB
    // ======================================

    let resumeDB;
    let resumeURL = null;

    const dbRequest = indexedDB.open("PortfolioDB", 1);

    dbRequest.onupgradeneeded = function (e) {

        const db = e.target.result;

        if (!db.objectStoreNames.contains("resumes")) {

            db.createObjectStore("resumes", {
                keyPath: "email"
            });

        }

    };

    dbRequest.onsuccess = function (e) {

        resumeDB = e.target.result;

        const resumeFile =
            document.getElementById("resumeFile");

        const resumeMessage =
            document.getElementById("resumeMessage");

        const resumeView =
            document.getElementById("resumeView");

        const resumeDownload =
            document.getElementById("resumeDownload");

        // Load previously saved resume

        function loadResume() {

            const transaction =
                resumeDB.transaction("resumes", "readonly");

            const store = transaction.objectStore("resumes");

            const request = store.get(user.email);

            request.onsuccess = function () {

                if (request.result) {

                    const savedFile = request.result.file;

                    if (resumeURL) {
                        URL.revokeObjectURL(resumeURL);
                    }

                    resumeURL = URL.createObjectURL(savedFile);

                    resumeMessage.textContent =
                        "Uploaded Resume: " + request.result.name;

                    resumeView.href = resumeURL;
                    resumeView.style.display = "inline-block";

                    resumeDownload.href = resumeURL;
                    resumeDownload.download = request.result.name;
                    resumeDownload.style.display = "inline-block";

                } else {

                    resumeMessage.textContent =
                        "No resume uploaded yet.";

                    resumeView.style.display = "none";
                    resumeDownload.style.display = "none";

                }

            };

        }

        loadResume();

        // Upload resume

        resumeFile.addEventListener("change", function () {

            const file = this.files[0];

            if (!file) return;

            const allowed = [".pdf", ".doc", ".docx"];

            const valid = allowed.some(ext =>
                file.name.toLowerCase().endsWith(ext)
            );

            if (!valid) {

                alert("Please select PDF, DOC or DOCX file.");

                this.value = "";

                return;

            }

            if (file.size > 5 * 1024 * 1024) {

                alert("File size must be less than 5 MB.");

                this.value = "";

                return;

            }

            const transaction =
                resumeDB.transaction("resumes", "readwrite");

            transaction.objectStore("resumes").put({

                email: user.email,
                name: file.name,
                file: file

            });

            transaction.oncomplete = function () {

                loadResume();

                alert("Resume uploaded successfully!");

            };

            transaction.onerror = function () {

                alert("Resume upload failed. Please try again.");

            };

        });

        // Remove resume

        document.getElementById("removeResume")
        .addEventListener("click", function () {

            const transaction =
                resumeDB.transaction("resumes", "readwrite");

            transaction.objectStore("resumes").delete(user.email);

            transaction.oncomplete = function () {

                if (resumeURL) {
                    URL.revokeObjectURL(resumeURL);
                    resumeURL = null;
                }

                resumeMessage.textContent =
                    "No resume uploaded yet.";

                resumeView.style.display = "none";
                resumeDownload.style.display = "none";

                resumeFile.value = "";

                alert("Resume removed successfully!");

            };

        });

    };

    dbRequest.onerror = function () {

        alert("Resume storage is not available in this browser.");

    };

    // ======================================
    // 8. FRIENDS & CONNECTIONS
    // ======================================

    function renderFriends() {

        const users =
            JSON.parse(localStorage.getItem("users")) || [];

        const friendsList =
            document.getElementById("friendsList");

        friendsList.innerHTML = "";

        const friends = user.friends || [];

        if (friends.length === 0) {
            friendsList.textContent = "No friends added yet.";
            return;
        }

        friends.forEach(email => {

            const friend = users.find(u =>
                u.email.toLowerCase() === email.toLowerCase()
            );

            if (!friend) return;

            const div = document.createElement("div");
            div.className = "friend-item";

            const name = document.createElement("h4");
            name.textContent = friend.name;

            const emailText = document.createElement("p");
            emailText.textContent = friend.email;

            const removeBtn = document.createElement("button");

            removeBtn.textContent = "Remove Friend";
            removeBtn.className = "remove-friend-btn";

            removeBtn.addEventListener("click", function () {

                if (!confirm("Do you want to remove this friend?")) {
                    return;
                }

                // Remove from current user
                user.friends = (user.friends || []).filter(f =>
                    f.toLowerCase() !== friend.email.toLowerCase()
                );

                // Remove from other user's list
                friend.friends = (friend.friends || []).filter(f =>
                    f.toLowerCase() !== user.email.toLowerCase()
                );

                const currentIndex = users.findIndex(u =>
                    u.email.toLowerCase() === user.email.toLowerCase()
                );

                const friendIndex = users.findIndex(u =>
                    u.email.toLowerCase() === friend.email.toLowerCase()
                );

                if (currentIndex !== -1) {
                    users[currentIndex] = user;
                }

                if (friendIndex !== -1) {
                    users[friendIndex] = friend;
                }

                localStorage.setItem("users", JSON.stringify(users));

                localStorage.setItem(
                    "loggedInUser",
                    JSON.stringify(user)
                );

                renderFriends();

            });

            div.appendChild(name);
            div.appendChild(emailText);
            div.appendChild(removeBtn);

            friendsList.appendChild(div);

        });

    }

    // Add Friend
    document.getElementById("addFriendBtn")
    .addEventListener("click", function () {

        const email = document.getElementById("friendEmail")
            .value.trim().toLowerCase();

        const message = document.getElementById("friendMessage");

        const users =
            JSON.parse(localStorage.getItem("users")) || [];

        if (!email) {
            message.textContent = "Please enter an email.";
            return;
        }

        const friend = users.find(u =>
            u.email.toLowerCase() === email
        );

        if (!friend) {
            message.textContent = "User not found.";
            return;
        }

        if (email === user.email.toLowerCase()) {
            message.textContent = "You cannot add yourself.";
            return;
        }

        user.friends = user.friends || [];

        if (user.friends.some(f =>
            f.toLowerCase() === email
        )) {
            message.textContent = "Friend already added.";
            return;
        }

        user.friends.push(friend.email);

        friend.friends = friend.friends || [];

        if (!friend.friends.some(f =>
            f.toLowerCase() === user.email.toLowerCase()
        )) {
            friend.friends.push(user.email);
        }

        const currentIndex = users.findIndex(u =>
            u.email.toLowerCase() === user.email.toLowerCase()
        );

        const friendIndex = users.findIndex(u =>
            u.email.toLowerCase() === friend.email.toLowerCase()
        );

        if (currentIndex !== -1) users[currentIndex] = user;
        if (friendIndex !== -1) users[friendIndex] = friend;

        localStorage.setItem("users", JSON.stringify(users));

        localStorage.setItem(
            "loggedInUser",
            JSON.stringify(user)
        );

        document.getElementById("friendEmail").value = "";

        message.textContent = "Friend added successfully!";

        renderFriends();

    });

    renderFriends();
    

    // ======================================
    // 9. LOGOUT
    // ======================================

    document.getElementById("logoutBtn")
    .addEventListener("click", function () {

        localStorage.removeItem("loggedInUser");

        alert("You have logged out successfully!");

        window.location.href = "index.html";

    });

}
