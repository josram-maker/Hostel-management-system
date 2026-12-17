// STORAGE KEYS
const BOOKED_ROOMS_KEY = "group3BookedRooms";
const BOOKINGS_STORAGE_KEY = "group3Bookings";

// =====================================================
// 1. STORAGE FUNCTIONS
// =====================================================

function getBookedRooms() {
    try {
        const data = JSON.parse(
            localStorage.getItem(BOOKED_ROOMS_KEY) || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error("Error reading booked rooms:", error);
        return [];
    }
}

function saveBookedRooms(rooms) {
    localStorage.setItem(
        BOOKED_ROOMS_KEY,
        JSON.stringify(rooms)
    );
}

function getSavedBookings() {
    try {
        const data = JSON.parse(
            localStorage.getItem(BOOKINGS_STORAGE_KEY) || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error("Error reading bookings:", error);
        return [];
    }
}

function saveBookings(bookings) {
    localStorage.setItem(
        BOOKINGS_STORAGE_KEY,
        JSON.stringify(bookings)
    );
}

// =====================================================
// 2. SECURITY: ESCAPE DISPLAYED DATABASE VALUES
// =====================================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// =====================================================
// 3. CHECK ROOM AVAILABILITY
// =====================================================

function isRoomBooked(room) {

    const bookedRooms = getBookedRooms();

    return (
        room.availability === "booked" ||
        bookedRooms.includes(room.id)
    );
}

// =====================================================
// 4. STAGE 4: LOAD ROOMS PAGE
// =====================================================

async function loadRooms() {

    const roomList = document.getElementById("room-list");

    // Do nothing if this is not the Rooms page
    if (!roomList) {
        return;
    }

    const roomCount = document.getElementById("room-count");
    const roomMessage = document.getElementById("room-message");

    try {

        roomMessage.textContent = "Loading hostel rooms...";

        const response = await fetch("data/rooms.json");

        if (!response.ok) {
            throw new Error("Could not load rooms.json");
        }

        const rooms = await response.json();

        if (!Array.isArray(rooms)) {
            throw new Error("Invalid room database.");
        }

        if (rooms.length === 0) {
            throw new Error("No rooms found.");
        }

        // Display rooms
        displayRooms(rooms);

        // Activate search and filters
        activateRoomFilters(rooms);

    } catch (error) {

        console.error("Room loading error:", error);

        roomCount.textContent = "Unable to load rooms";

        roomMessage.textContent =
            "Check that rooms.json exists in the data folder and that you are using Live Server.";

        roomList.innerHTML = "";
    }
}

// =====================================================
// 5. DISPLAY ROOMS AND FILTERS
// =====================================================

function displayRooms(rooms) {

    const roomList = document.getElementById("room-list");
    const roomCount = document.getElementById("room-count");
    const roomMessage = document.getElementById("room-message");

    if (!roomList) return;

    const searchValue =
        document.getElementById("room-search").value
        .trim()
        .toLowerCase();

    const blockValue =
        document.getElementById("block-filter").value;

    const floorValue =
        document.getElementById("floor-filter").value;

    const availabilityValue =
        document.getElementById("availability-filter").value;

    // FILTER ROOMS
    const filteredRooms = rooms.filter(room => {

        const booked = isRoomBooked(room);

        const status = booked ? "booked" : "available";

        const matchesSearch =
            String(room.id).toLowerCase().includes(searchValue);

        const matchesBlock =
            blockValue === "all" ||
            String(room.block) === blockValue;

        const matchesFloor =
            floorValue === "all" ||
            String(room.floor) === floorValue;

        const matchesAvailability =
            availabilityValue === "all" ||
            availabilityValue === status;

        return (
            matchesSearch &&
            matchesBlock &&
            matchesFloor &&
            matchesAvailability
        );
    });

    roomCount.textContent =
        `Showing ${filteredRooms.length} of ${rooms.length} rooms`;

    roomMessage.textContent = "";

    // NO RESULTS
    if (filteredRooms.length === 0) {

        roomList.innerHTML = `
            <div class="room-empty">
                <h3>No rooms found</h3>
                <p>Try changing your search or filters.</p>
            </div>
        `;

        return;
    }

    // CREATE ROOM CARDS
    roomList.innerHTML = filteredRooms.map(room => {

        const booked = isRoomBooked(room);

        const statusClass = booked ? "booked" : "available";

        const statusText = booked ? "Booked" : "Available";

        const bookingButton = booked
            ? `<button class="room-book-btn" disabled>
                    Room Unavailable
               </button>`
            : `<a class="room-book-btn"
                  href="booking.html?room=${encodeURIComponent(room.id)}">
                    Book This Room
               </a>`;

        return `
            <article class="room-card">

                <img
                    src="${escapeHTML(room.image)}"
                    alt="Hostel room ${escapeHTML(room.id)}"
                    loading="lazy"
                >

                <div class="room-card-content">

                    <h3>Room ${escapeHTML(room.id)}</h3>

                    <p>
                        <strong>Block:</strong>
                        ${escapeHTML(room.block)}
                    </p>

                    <p>
                        <strong>Floor:</strong>
                        ${escapeHTML(room.floor)}
                    </p>

                    <p>
                        <strong>Room Type:</strong>
                        ${escapeHTML(room.type)}
                    </p>

                    <p>
                        <strong>Capacity:</strong>
                        ${escapeHTML(room.capacity)} Students
                    </p>

                    <p>
                        <strong>Study Areas:</strong>
                        ${escapeHTML(room.studyAreas)}
                    </p>

                    <div class="room-card-price">
                        KSh ${Number(room.price).toLocaleString("en-KE")}
                    </div>

                    <span class="room-status ${statusClass}">
                        ${statusText}
                    </span>

                    ${bookingButton}

                </div>
            </article>
        `;

    }).join("");
}

// =====================================================
// 6. SEARCH AND FILTER FUNCTIONALITY
// =====================================================

function activateRoomFilters(rooms) {

    const searchInput = document.getElementById("room-search");

    const blockFilter = document.getElementById("block-filter");

    const floorFilter = document.getElementById("floor-filter");

    const availabilityFilter =
        document.getElementById("availability-filter");

    const resetButton = document.getElementById("reset-filters");

    searchInput.addEventListener("input", () => {
        displayRooms(rooms);
    });

    blockFilter.addEventListener("change", () => {
        displayRooms(rooms);
    });

    floorFilter.addEventListener("change", () => {
        displayRooms(rooms);
    });

    availabilityFilter.addEventListener("change", () => {
        displayRooms(rooms);
    });

    resetButton.addEventListener("click", () => {

        searchInput.value = "";
        blockFilter.value = "all";
        floorFilter.value = "all";
        availabilityFilter.value = "all";

        displayRooms(rooms);
    });
}

// =====================================================
// 7. STAGE 5: BOOKING PAGE INITIALIZATION
// =====================================================

async function initializeBookingPage() {

    const bookingForm = document.getElementById("booking-form");

    // Only execute on booking.html
    if (!bookingForm) return;

    const roomSelect = document.getElementById("room-id");

    const roomDetails =
        document.getElementById("selected-room-details");

    const bookingMessage =
        document.getElementById("booking-message");

    const submitButton =
        document.getElementById("submit-booking");

    let rooms = [];

    try {

        const response = await fetch("data/rooms.json");

        if (!response.ok) {
            throw new Error("Room database could not be loaded.");
        }

        rooms = await response.json();

        if (!Array.isArray(rooms)) {
            throw new Error("Invalid room database.");
        }

        populateAvailableRooms();

        // PRESELECT ROOM FROM URL
        const requestedRoom = new URLSearchParams(
            window.location.search
        ).get("room");

        if (requestedRoom) {

            const available = rooms.find(room =>
                room.id === requestedRoom && !isRoomBooked(room)
            );

            if (available) {

                roomSelect.value = requestedRoom;

                showSelectedRoom(available);

            } else {

                bookingMessage.textContent =
                    "The selected room is unavailable. Please choose another room.";

                bookingMessage.className = "booking-message error";
            }
        }

    } catch (error) {

        console.error("Booking initialization error:", error);

        roomSelect.innerHTML =
            `<option value="">Database unavailable</option>`;

        bookingMessage.textContent =
            "Unable to load rooms. Please check your database and Live Server.";

        bookingMessage.className = "booking-message error";

        submitButton.disabled = true;

        return;
    }

    // UPDATE ROOM DETAILS WHEN SELECTION CHANGES
    roomSelect.addEventListener("change", () => {

        const room = rooms.find(
            item => item.id === roomSelect.value
        );

        showSelectedRoom(room);

        bookingMessage.textContent = "";
        bookingMessage.className = "booking-message";
    });

    // =================================================
    // POPULATE AVAILABLE ROOMS
    // =================================================

    function populateAvailableRooms() {

        const availableRooms = rooms.filter(room =>
            !isRoomBooked(room)
        );

        roomSelect.innerHTML = `
            <option value="">-- Choose an available room --</option>

            ${availableRooms.map(room => `
                <option value="${escapeHTML(room.id)}">
                    ${escapeHTML(room.id)} -
                    Block ${escapeHTML(room.block)} -
                    Floor ${escapeHTML(room.floor)}
                </option>
            `).join("")}
        `;

        if (availableRooms.length === 0) {

            roomSelect.innerHTML =
                `<option value="">No available rooms</option>`;

            submitButton.disabled = true;

            bookingMessage.textContent =
                "All rooms are currently booked.";

            bookingMessage.className = "booking-message error";
        }
    }

    // =================================================
    // SHOW SELECTED ROOM DETAILS
    // =================================================

    function showSelectedRoom(room) {

        if (!room) {

            roomDetails.textContent =
                "Select a room to see its details.";

            return;
        }

        roomDetails.innerHTML = `
            <strong>Room:</strong> ${escapeHTML(room.id)}<br>
            <strong>Block:</strong> ${escapeHTML(room.block)}<br>
            <strong>Floor:</strong> ${escapeHTML(room.floor)}<br>
            <strong>Capacity:</strong> ${escapeHTML(room.capacity)} students<br>
            <strong>Study Areas:</strong> ${escapeHTML(room.studyAreas)}<br>
            <strong>Price:</strong> KSh ${Number(room.price).toLocaleString("en-KE")}
        `;
    }

    // =================================================
    // 8. FORM VALIDATION
    // =================================================

    function clearErrors() {

        const errorIds = [
            "name-error",
            "registration-error",
            "email-error",
            "phone-error",
            "room-error",
            "agreement-error"
        ];

        errorIds.forEach(id => {
            document.getElementById(id).textContent = "";
        });
    }

    function showError(id, message) {
        document.getElementById(id).textContent = message;
    }

    // =================================================
    // 9. PROCESS STUDENT BOOKING
    // =================================================

    bookingForm.addEventListener("submit", event => {

        event.preventDefault();

        clearErrors();

        bookingMessage.textContent = "";
        bookingMessage.className = "booking-message";

        const studentName =
            document.getElementById("student-name").value.trim();

        const registrationNumber =
            document.getElementById("registration-number").value.trim();

        const email =
            document.getElementById("student-email").value.trim();

        const phone =
            document.getElementById("student-phone").value.trim();

        const selectedRoomId = roomSelect.value;

        const agreement =
            document.getElementById("booking-agreement").checked;

        let valid = true;

        // VALIDATE NAME
        if (studentName.length < 3) {

            showError(
                "name-error",
                "Enter your full name (at least 3 characters)."
            );

            valid = false;
        }

        // VALIDATE REGISTRATION NUMBER
        if (registrationNumber.length < 4) {

            showError(
                "registration-error",
                "Enter a valid registration number."
            );

            valid = false;
        }

        // VALIDATE EMAIL
        const emailInput =
            document.getElementById("student-email");

        if (!emailInput.checkValidity()) {

            showError(
                "email-error",
                "Enter a valid email address."
            );

            valid = false;
        }

        // VALIDATE PHONE
        const phoneInput =
            document.getElementById("student-phone");

        if (!phoneInput.checkValidity()) {

            showError(
                "phone-error",
                "Enter a valid phone number."
            );

            valid = false;
        }

        // VALIDATE ROOM
        if (!selectedRoomId) {

            showError(
                "room-error",
                "Please select an available room."
            );

            valid = false;
        }

        // VALIDATE AGREEMENT
        if (!agreement) {

            showError(
                "agreement-error",
                "Please confirm your booking."
            );

            valid = false;
        }

        if (!valid) return;

        const selectedRoom = rooms.find(
            room => room.id === selectedRoomId
        );

        if (!selectedRoom) {

            bookingMessage.textContent =
                "Selected room does not exist.";

            bookingMessage.className = "booking-message error";

            return;
        }

        // CHECK AVAILABILITY AGAIN
        // This prevents booking the same room twice in this browser.

        if (isRoomBooked(selectedRoom)) {

            bookingMessage.textContent =
                "Sorry! This room has already been booked. Please choose another room.";

            bookingMessage.className = "booking-message error";

            populateAvailableRooms();

            roomSelect.value = "";
            showSelectedRoom(null);

            return;
        }

        // CREATE BOOKING RECORD
        const booking = {

            bookingId: "G3-" + Date.now(),

            studentName: studentName,

            registrationNumber: registrationNumber,

            email: email,

            phone: phone,

            roomId: selectedRoom.id,

            block: selectedRoom.block,

            floor: selectedRoom.floor,

            price: selectedRoom.price,

            bookingDate: new Date().toISOString(),

            status: "Confirmed"
        };

        // SAVE BOTH BOOKING AND ROOM STATUS
        try {

            const previousBookedRooms = getBookedRooms();

            const previousBookings = getSavedBookings();

            const updatedBookedRooms = [
                ...previousBookedRooms,
                selectedRoomId
            ];

            const updatedBookings = [
                ...previousBookings,
                booking
            ];

            // Save room availability first
            saveBookedRooms(updatedBookedRooms);

            try {

                // Then save the booking record
                saveBookings(updatedBookings);

            } catch (error) {

                // Roll back room availability if booking save fails
                saveBookedRooms(previousBookedRooms);

                throw error;
            }

            // CONFIRM SUCCESS
            bookingMessage.innerHTML = `
                <strong>Booking successful!</strong><br><br>

                Booking Reference:
                <strong>${escapeHTML(booking.bookingId)}</strong><br>

                Student:
                ${escapeHTML(studentName)}<br>

                Room:
                <strong>${escapeHTML(selectedRoom.id)}</strong><br>

                Block:
                ${escapeHTML(selectedRoom.block)}<br>

                Status:
                <strong>Confirmed</strong><br><br>

                Your room is now marked as booked.

                <br><br>

                <a href="my-bookings.html">
                    View My Bookings
                </a>
            `;

            bookingMessage.className = "booking-message success";

            // Update the booking form
            bookingForm.reset();

            // Rebuild options without the booked room
            populateAvailableRooms();

            showSelectedRoom(null);

            // Disable button only if there are no rooms left
            submitButton.disabled =
                roomSelect.options.length <= 1;

        } catch (error) {

            console.error("Booking storage error:", error);

            bookingMessage.textContent =
                "Booking could not be saved. Please check your browser storage.";

            bookingMessage.className = "booking-message error";
        }
    });
}

// =====================================================
// 10. START THE APPLICATION
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    loadRooms();

    initializeBookingPage();

});

/* =================================
   STAGE 6: MY BOOKINGS PAGE
================================= */

function displayMyBookings() {
    const bookingsList = document.getElementById("my-bookings-list");

    // Only run on the My Bookings page
    if (!bookingsList) return;

    const noBookings = document.getElementById("no-bookings");

    const totalElement = document.getElementById("total-bookings");
    const activeElement = document.getElementById("active-bookings");
    const cancelledElement = document.getElementById("cancelled-bookings");

    const bookings = JSON.parse(
        localStorage.getItem("group3Bookings") || "[]"
    );

    const activeBookings = bookings.filter(
        booking => booking.status !== "Cancelled"
    );

    const cancelledBookings = bookings.filter(
        booking => booking.status === "Cancelled"
    );

    totalElement.textContent = bookings.length;
    activeElement.textContent = activeBookings.length;
    cancelledElement.textContent = cancelledBookings.length;

    bookingsList.innerHTML = "";

    if (bookings.length === 0) {
        noBookings.hidden = false;
        return;
    }

    noBookings.hidden = true;

    bookings.slice().reverse().forEach(booking => {
        const isCancelled = booking.status === "Cancelled";

        const card = document.createElement("article");
        card.className = "my-booking-card";

        card.innerHTML = `
            <div>
                <h3>Room ${escapeHTML(booking.roomId || "Unknown")}</h3>

                <p><strong>Student:</strong>
                    ${escapeHTML(booking.studentName || "Not provided")}
                </p>

                <p><strong>Registration Number:</strong>
                    ${escapeHTML(booking.registrationNumber || "Not provided")}
                </p>

                <p><strong>Email:</strong>
                    ${escapeHTML(booking.email || "Not provided")}
                </p>

                <p><strong>Phone:</strong>
                    ${escapeHTML(booking.phone || "Not provided")}
                </p>

                <p><strong>Booking Date:</strong>
                    ${escapeHTML(booking.bookingDate || "Not recorded")}
                </p>

                <p><strong>Price:</strong> KSh 10,000</p>

                <span class="booking-status ${isCancelled ? "cancelled" : ""}">
                    ${isCancelled ? "CANCELLED" : "ACTIVE"}
                </span>
            </div>

            <div>
                <button
                    class="cancel-booking-btn"
                    data-booking-id="${escapeHTML(booking.id || "")}"
                    ${isCancelled ? "disabled" : ""}
                >
                    ${isCancelled ? "Cancelled" : "Cancel Booking"}
                </button>
            </div>
        `;

        bookingsList.appendChild(card);
    });

    bookingsList.querySelectorAll(".cancel-booking-btn").forEach(button => {
        button.addEventListener("click", function () {
            cancelMyBooking(this.dataset.bookingId);
        });
    });
}


function cancelMyBooking(bookingId) {
    if (!bookingId) {
        alert("This booking cannot be identified.");
        return;
    }

    const confirmation = confirm(
        "Are you sure you want to cancel this hostel booking?"
    );

    if (!confirmation) return;

    const bookings = JSON.parse(
        localStorage.getItem("group3Bookings") || "[]"
    );

    const bookingIndex = bookings.findIndex(
        booking => String(booking.id) === String(bookingId)
    );

    if (bookingIndex === -1) {
        alert("Booking not found.");
        return;
    }

    const booking = bookings[bookingIndex];

    if (booking.status === "Cancelled") {
        alert("This booking is already cancelled.");
        return;
    }

    const roomId = booking.roomId;

    // Mark the booking as cancelled
    bookings[bookingIndex].status = "Cancelled";
    bookings[bookingIndex].cancelledAt = new Date().toISOString();

    // Remove the room from the booked rooms list
    const bookedRooms = JSON.parse(
        localStorage.getItem("group3BookedRooms") || "[]"
    );

    const updatedBookedRooms = bookedRooms.filter(
        id => id !== roomId
    );

    try {
        localStorage.setItem(
            "group3Bookings",
            JSON.stringify(bookings)
        );

        localStorage.setItem(
            "group3BookedRooms",
            JSON.stringify(updatedBookedRooms)
        );

        alert("Booking cancelled successfully. The room is now available.");

        displayMyBookings();

    } catch (error) {
        console.error("Cancellation error:", error);
        alert("Unable to cancel the booking. Please try again.");
    }
}

// STAGE 6: Start My Bookings page
document.addEventListener("DOMContentLoaded", function () {
    displayMyBookings();
});
