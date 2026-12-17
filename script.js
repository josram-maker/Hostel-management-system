
/* =========================================================
   HOSTEL BOOKING SYSTEM
   COMPLETE JAVASCRIPT — STAGES 1 TO 9

   Files required in the same project folder:
   index.html
   rooms.html
   booking.html
   my-bookings.html
   about.html
   dashboard.html
   receipt.html
   style.css
   script.js
   rooms.json

   Storage:
   hostelBookings
   hostelBookedRooms
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       1. GLOBAL CONFIGURATION
    ===================================================== */

    const BOOKINGS_KEY = "hostelBookings";
    const BOOKED_ROOMS_KEY = "hostelBookedRooms";
    const ROOMS_FILE = "rooms.json";

    let allRooms = [];

    /* =====================================================
       2. GENERAL HELPER FUNCTIONS
    ===================================================== */

    function getBookings() {
        try {
            const bookings = JSON.parse(
                localStorage.getItem(BOOKINGS_KEY) || "[]"
            );

            return Array.isArray(bookings) ? bookings : [];

        } catch (error) {
            console.error("Booking storage error:", error);
            return [];
        }
    }

    function saveBookings(bookings) {
        localStorage.setItem(
            BOOKINGS_KEY,
            JSON.stringify(bookings)
        );
    }

    function isActiveBooking(booking) {
        return (
            booking.status === "confirmed" ||
            booking.status === "booked"
        );
    }

    function getActiveBookings() {
        return getBookings().filter(isActiveBooking);
    }

    function getBookedRoomIds() {
        return new Set(
            getActiveBookings()
                .map(booking => booking.roomId)
                .filter(Boolean)
        );
    }

    function synchronizeBookedRooms() {
        const bookedIds = [...getBookedRoomIds()];

        localStorage.setItem(
            BOOKED_ROOMS_KEY,
            JSON.stringify(bookedIds)
        );
    }

    function formatCurrency(amount) {
        return "KSh " + Number(amount || 0).toLocaleString("en-KE");
    }

    function formatDate(dateValue) {
        if (!dateValue) return "—";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-KE", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function formatDateTime(dateValue) {
        if (!dateValue) return "—";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleString("en-KE", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function setText(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent =
                value === undefined || value === null || value === ""
                    ? "—"
                    : String(value);
        }
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;
    }

    /* =====================================================
       3. MOBILE NAVIGATION — STAGE 1
    ===================================================== */

    const menuToggle = document.getElementById("menu-toggle");
    const mainNavigation = document.getElementById("main-navigation");

    if (menuToggle && mainNavigation) {

        menuToggle.addEventListener("click", () => {

            const isOpen = mainNavigation.classList.toggle("nav-open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation menu" : "Open navigation menu"
            );

            menuToggle.textContent = isOpen ? "✕" : "☰";
        });

        mainNavigation.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {

                mainNavigation.classList.remove("nav-open");

                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.setAttribute(
                    "aria-label",
                    "Open navigation menu"
                );

                menuToggle.textContent = "☰";
            });

        });
    }

    /* =====================================================
       4. LOAD ROOM DATA
    ===================================================== */

    async function loadRooms() {

        if (allRooms.length > 0) {
            return allRooms;
        }

        const response = await fetch(ROOMS_FILE);

        if (!response.ok) {
            throw new Error("Could not load rooms.json.");
        }

        const rooms = await response.json();

        if (!Array.isArray(rooms)) {
            throw new Error("Room data must be an array.");
        }

        allRooms = rooms;

        return allRooms;
    }

    /* =====================================================
       5. ROOM AVAILABILITY
    ===================================================== */

    function isRoomAvailable(roomId) {
        return !getBookedRoomIds().has(roomId);
    }

    function getAvailableRooms() {
        return allRooms.filter(room => isRoomAvailable(room.id));
    }

    /* =====================================================
       6. ROOM CATALOGUE — STAGES 3 AND 4
    ===================================================== */

    const roomsGrid = document.getElementById("rooms-grid");

    if (roomsGrid) {

        const searchInput = document.getElementById("room-search");
        const blockFilter = document.getElementById("block-filter");
        const floorFilter = document.getElementById("floor-filter");
        const availabilityFilter = document.getElementById(
            "availability-filter"
        );

        const resetFilters = document.getElementById("reset-filters");
        const resultsCount = document.getElementById("results-count");
        const totalRoomsElement = document.getElementById("total-rooms");
        const noRoomsMessage = document.getElementById("no-rooms");

        function displayRooms() {

            roomsGrid.replaceChildren();

            const searchTerm = searchInput
                ? searchInput.value.trim().toLowerCase()
                : "";

            const selectedBlock = blockFilter
                ? blockFilter.value
                : "all";

            const selectedFloor = floorFilter
                ? floorFilter.value
                : "all";

            const selectedAvailability = availabilityFilter
                ? availabilityFilter.value
                : "all";

            const filteredRooms = allRooms.filter(room => {

                const available = isRoomAvailable(room.id);

                const matchesSearch =
                    room.id.toLowerCase().includes(searchTerm) ||
                    room.block.toLowerCase().includes(searchTerm) ||
                    String(room.floor).includes(searchTerm);

                const matchesBlock =
                    selectedBlock === "all" ||
                    room.block === selectedBlock;

                const matchesFloor =
                    selectedFloor === "all" ||
                    String(room.floor) === selectedFloor;

                const matchesAvailability =
                    selectedAvailability === "all" ||
                    (
                        selectedAvailability === "available" &&
                        available
                    ) ||
                    (
                        selectedAvailability === "booked" &&
                        !available
                    );

                return (
                    matchesSearch &&
                    matchesBlock &&
                    matchesFloor &&
                    matchesAvailability
                );
            });

            if (resultsCount) {
                resultsCount.textContent =
                    filteredRooms.length.toLocaleString("en-KE") +
                    " rooms found";
            }

            if (totalRoomsElement) {
                totalRoomsElement.textContent =
                    allRooms.length.toLocaleString("en-KE");
            }

            if (noRoomsMessage) {
                noRoomsMessage.hidden = filteredRooms.length > 0;
            }

            filteredRooms.forEach(room => {

                const available = isRoomAvailable(room.id);

                const card = createElement("article", "room-card");

                const image = document.createElement("img");

                image.src = room.image;
                image.alt = "Student accommodation room " + room.id;
                image.loading = "lazy";

                const details = createElement("div", "room-details");

                const heading = createElement("div", "room-card-heading");

                const roomTitle = createElement("h3", "", "Room " + room.id);

                const status = createElement(
                    "span",
                    "room-status " + (available ? "available" : "booked"),
                    available ? "Available" : "Booked"
                );

                heading.append(roomTitle, status);

                const description = createElement(
                    "p",
                    "",
                    "Block " + room.block +
                    " · Floor " + room.floor +
                    " · " + room.capacity + " students"
                );

                const studyAreas = createElement(
                    "p",
                    "",
                    "Study areas: " + room.studyAreas
                );

                const price = createElement(
                    "strong",
                    "room-price",
                    formatCurrency(room.price)
                );

                const bookLink = document.createElement("a");

                bookLink.className = "room-book-button";

                if (available) {
                    bookLink.href =
                        "booking.html?room=" +
                        encodeURIComponent(room.id);

                    bookLink.textContent = "Book This Room";
                } else {
                    bookLink.href = "javascript:void(0)";
                    bookLink.textContent = "Currently Booked";
                    bookLink.classList.add("disabled");
                    bookLink.setAttribute("aria-disabled", "true");
                }

                details.append(
                    heading,
                    description,
                    studyAreas,
                    price,
                    bookLink
                );

                card.append(image, details);

                roomsGrid.appendChild(card);
            });
        }

        async function initializeRoomCatalogue() {

            try {

                await loadRooms();

                displayRooms();

                if (searchInput) {
                    searchInput.addEventListener("input", displayRooms);
                }

                if (blockFilter) {
                    blockFilter.addEventListener("change", displayRooms);
                }

                if (floorFilter) {
                    floorFilter.addEventListener("change", displayRooms);
                }

                if (availabilityFilter) {
                    availabilityFilter.addEventListener(
                        "change",
                        displayRooms
                    );
                }

                if (resetFilters) {

                    resetFilters.addEventListener("click", () => {

                        if (searchInput) searchInput.value = "";
                        if (blockFilter) blockFilter.value = "all";
                        if (floorFilter) floorFilter.value = "all";

                        if (availabilityFilter) {
                            availabilityFilter.value = "all";
                        }

                        displayRooms();
                    });
                }

            } catch (error) {

                console.error("Room catalogue error:", error);

                roomsGrid.textContent =
                    "Unable to load rooms. Please check rooms.json and run the project using Live Server.";
            }
        }

        initializeRoomCatalogue();

        window.addEventListener("focus", displayRooms);

        window.addEventListener("storage", event => {

            if (
                event.key === BOOKINGS_KEY ||
                event.key === BOOKED_ROOMS_KEY
            ) {
                displayRooms();
            }
        });
    }

    /* =====================================================
       7. BOOKING SYSTEM — STAGE 5
    ===================================================== */

    const bookingForm = document.getElementById("booking-form");

    if (bookingForm) {

        const studentName = document.getElementById("student-name");
        const registrationNumber = document.getElementById(
            "registration-number"
        );

        const studentEmail = document.getElementById("student-email");
        const studentPhone = document.getElementById("student-phone");

        const selectedRoom = document.getElementById("selected-room");
        const bookingPrice = document.getElementById("booking-price");

        const bookingMessage = document.getElementById("booking-message");
        const bookingSubmit = document.getElementById("booking-submit");

        function showBookingMessage(message, type) {

            if (!bookingMessage) return;

            bookingMessage.textContent = message;

            bookingMessage.className =
                "booking-message " + (type || "");

        }

        function updateBookingPrice() {

            if (!selectedRoom || !bookingPrice) return;

            const room = allRooms.find(
                item => item.id === selectedRoom.value
            );

            bookingPrice.textContent = room
                ? formatCurrency(room.price)
                : formatCurrency(10000);
        }

        async function initializeBookingForm() {

            try {

                await loadRooms();

                if (!selectedRoom) return;

                const requestedRoom = new URLSearchParams(
                    window.location.search
                ).get("room");

                selectedRoom.replaceChildren();

                const defaultOption = document.createElement("option");

                defaultOption.value = "";
                defaultOption.textContent = "Select an available room";

                selectedRoom.appendChild(defaultOption);

                const availableRooms = getAvailableRooms();

                availableRooms.forEach(room => {

                    const option = document.createElement("option");

                    option.value = room.id;

                    option.textContent =
                        room.id +
                        " | Block " + room.block +
                        " | Floor " + room.floor;

                    if (room.id === requestedRoom) {
                        option.selected = true;
                    }

                    selectedRoom.appendChild(option);
                });

                if (
                    requestedRoom &&
                    !availableRooms.some(room => room.id === requestedRoom)
                ) {
                    showBookingMessage(
                        "The selected room is no longer available. Please choose another room.",
                        "error"
                    );
                }

                updateBookingPrice();

                selectedRoom.addEventListener(
                    "change",
                    updateBookingPrice
                );

            } catch (error) {

                console.error("Booking form error:", error);

                showBookingMessage(
                    "Unable to load available rooms. Please check rooms.json.",
                    "error"
                );
            }
        }

        bookingForm.addEventListener("submit", event => {

            event.preventDefault();

            const name = studentName
                ? studentName.value.trim()
                : "";

            const registration = registrationNumber
                ? registrationNumber.value.trim()
                : "";

            const email = studentEmail
                ? studentEmail.value.trim()
                : "";

            const phone = studentPhone
                ? studentPhone.value.trim()
                : "";

            const roomId = selectedRoom
                ? selectedRoom.value
                : "";

            if (!name || !registration || !email || !phone || !roomId) {

                showBookingMessage(
                    "Please complete all required fields.",
                    "error"
                );

                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {

                showBookingMessage(
                    "Please enter a valid email address.",
                    "error"
                );

                return;
            }

            if (phone.length < 7) {

                showBookingMessage(
                    "Please enter a valid phone number.",
                    "error"
                );

                return;
            }

            const room = allRooms.find(
                item => item.id === roomId
            );

            if (!room) {

                showBookingMessage(
                    "Selected room could not be found.",
                    "error"
                );

                return;
            }

            const bookings = getBookings();

            const alreadyBooked = bookings.some(booking => {

                return (
                    isActiveBooking(booking) &&
                    booking.registrationNumber.toLowerCase() ===
                    registration.toLowerCase()
                );
            });

            if (alreadyBooked) {

                showBookingMessage(
                    "This student registration number already has an active booking.",
                    "error"
                );

                return;
            }

            if (!isRoomAvailable(roomId)) {

                showBookingMessage(
                    "Sorry, this room has already been booked. Please select another room.",
                    "error"
                );

                return;
            }

            const bookingReference =
                "HB-" + Date.now().toString().slice(-8);

            const newBooking = {
                id: bookingReference,
                roomId: room.id,
                studentName: name,
                registrationNumber: registration,
                email: email,
                phone: phone,
                price: Number(room.price),
                currency: "KES",
                bookingDate: new Date().toISOString(),
                status: "confirmed"
            };

            bookings.push(newBooking);

            try {

                saveBookings(bookings);
                synchronizeBookedRooms();

                showBookingMessage(
                    "Booking successful! Your reference is " +
                    bookingReference,
                    "success"
                );

                if (bookingSubmit) {
                    bookingSubmit.disabled = true;
                    bookingSubmit.textContent = "Booking Successful";
                }

                // Open the newly generated receipt.
                window.location.href =
                    "receipt.html?booking=" +
                    encodeURIComponent(bookingReference);

            } catch (error) {

                console.error("Could not save booking:", error);

                showBookingMessage(
                    "Your booking could not be saved. Please try again.",
                    "error"
                );

                if (bookingSubmit) {
                    bookingSubmit.disabled = false;
                }
            }
        });

        initializeBookingForm();
    }

    /* =====================================================
       8. MY BOOKINGS — STAGE 6
    ===================================================== */

    const myBookingsList = document.getElementById("my-bookings-list");

    if (myBookingsList) {

        const bookingSearch = document.getElementById("booking-search");

        const totalBookingsElement = document.getElementById(
            "total-bookings"
        );

        const activeBookingsElement = document.getElementById(
            "active-bookings"
        );

        const cancelledBookingsElement = document.getElementById(
            "cancelled-bookings"
        );

        const noBookingsMessage = document.getElementById("no-bookings");

        function updateBookingSummary(bookings) {

            const active = bookings.filter(isActiveBooking).length;

            const cancelled = bookings.filter(
                booking => booking.status === "cancelled"
            ).length;

            if (totalBookingsElement) {
                totalBookingsElement.textContent = bookings.length;
            }

            if (activeBookingsElement) {
                activeBookingsElement.textContent = active;
            }

            if (cancelledBookingsElement) {
                cancelledBookingsElement.textContent = cancelled;
            }
        }

        function displayMyBookings() {

            const bookings = getBookings();

            updateBookingSummary(bookings);

            const searchTerm = bookingSearch
                ? bookingSearch.value.trim().toLowerCase()
                : "";

            const filteredBookings = [...bookings]
                .filter(booking => {

                    return (
                        String(booking.id || "")
                            .toLowerCase().includes(searchTerm) ||

                        String(booking.registrationNumber || "")
                            .toLowerCase().includes(searchTerm) ||

                        String(booking.roomId || "")
                            .toLowerCase().includes(searchTerm) ||

                        String(booking.studentName || "")
                            .toLowerCase().includes(searchTerm)
                    );
                })
                .sort((a, b) => {
                    return new Date(b.bookingDate || 0) -
                           new Date(a.bookingDate || 0);
                });

            myBookingsList.replaceChildren();

            if (noBookingsMessage) {
                noBookingsMessage.hidden =
                    filteredBookings.length > 0;
            }

            if (filteredBookings.length === 0) {

                if (noBookingsMessage && bookings.length > 0) {
                    noBookingsMessage.textContent =
                        "No bookings match your search.";
                }

                return;
            }

            filteredBookings.forEach(booking => {

                const active = isActiveBooking(booking);

                const record = createElement(
                    "article",
                    "booking-record"
                );

                record.dataset.bookingId = booking.id;

                const header = createElement(
                    "div",
                    "booking-record-header"
                );

                const title = createElement(
                    "h3",
                    "",
                    "Room " + booking.roomId
                );

                const status = createElement(
                    "span",
                    "booking-record-status " +
                    (active ? "confirmed" : "cancelled"),
                    active ? "Confirmed" : "Cancelled"
                );

                header.append(title, status);

                const details = createElement(
                    "div",
                    "booking-record-details"
                );

                const detailValues = [
                    ["Booking Reference", booking.id],
                    ["Student Name", booking.studentName],
                    ["Registration Number", booking.registrationNumber],
                    ["Email", booking.email],
                    ["Phone", booking.phone],
                    ["Booking Date", formatDate(booking.bookingDate)]
                ];

                detailValues.forEach(([label, value]) => {

                    const detail = createElement(
                        "div",
                        "booking-record-detail"
                    );

                    const labelElement = createElement(
                        "span",
                        "",
                        label
                    );

                    const valueElement = createElement(
                        "strong",
                        "",
                        value || "—"
                    );

                    detail.append(labelElement, valueElement);
                    details.appendChild(detail);
                });

                const footer = createElement(
                    "div",
                    "booking-record-footer"
                );

                const price = createElement(
                    "strong",
                    "booking-record-price",
                    formatCurrency(booking.price)
                );

                const actions = createElement(
                    "div",
                    "booking-record-actions"
                );

                const receiptLink = document.createElement("a");

                receiptLink.className = "booking-receipt-link";

                receiptLink.href =
                    "receipt.html?booking=" +
                    encodeURIComponent(booking.id);

                receiptLink.textContent = "View Receipt";

                actions.appendChild(receiptLink);

                if (active) {

                    const cancelButton = document.createElement("button");

                    cancelButton.type = "button";
                    cancelButton.className = "cancel-booking-button";
                    cancelButton.dataset.bookingId = booking.id;
                    cancelButton.textContent = "Cancel Booking";

                    actions.appendChild(cancelButton);
                }

                footer.append(price, actions);

                record.append(header, details, footer);

                myBookingsList.appendChild(record);
            });
        }

        myBookingsList.addEventListener("click", event => {

            const cancelButton = event.target.closest(
                ".cancel-booking-button"
            );

            if (!cancelButton) return;

            const bookingId = cancelButton.dataset.bookingId;

            const confirmed = window.confirm(
                "Are you sure you want to cancel booking " +
                bookingId + "?"
            );

            if (!confirmed) return;

            const bookings = getBookings();

            const booking = bookings.find(
                item => item.id === bookingId
            );

            if (!booking || !isActiveBooking(booking)) {
                alert("This booking is no longer active.");
                displayMyBookings();
                return;
            }

            booking.status = "cancelled";
            booking.cancelledAt = new Date().toISOString();

            saveBookings(bookings);
            synchronizeBookedRooms();

            displayMyBookings();

            alert(
                "Booking " + bookingId +
                " has been cancelled. Its room is now available."
            );
        });

        if (bookingSearch) {
            bookingSearch.addEventListener(
                "input",
                displayMyBookings
            );
        }

        displayMyBookings();

        window.addEventListener("focus", displayMyBookings);

        window.addEventListener("storage", event => {

            if (event.key === BOOKINGS_KEY) {
                displayMyBookings();
            }
        });
    }

    /* =====================================================
       9. MANAGEMENT DASHBOARD — STAGE 8
    ===================================================== */

    const dashboard = document.getElementById(
        "dashboard-total-rooms"
    );

    if (dashboard) {

        function setDashboardValue(id, value) {

            const element = document.getElementById(id);

            if (element) {
                element.textContent =
                    Number(value).toLocaleString("en-KE");
            }
        }

        function renderRecentDashboardBookings(bookings) {

            const tableBody = document.getElementById(
                "dashboard-recent-bookings"
            );

            if (!tableBody) return;

            tableBody.replaceChildren();

            const recentBookings = [...bookings]
                .sort((a, b) => {
                    return new Date(b.bookingDate || 0) -
                           new Date(a.bookingDate || 0);
                })
                .slice(0, 8);

            if (recentBookings.length === 0) {

                const row = document.createElement("tr");
                const cell = document.createElement("td");

                cell.colSpan = 6;
                cell.className = "dashboard-loading";
                cell.textContent = "No booking records found.";

                row.appendChild(cell);
                tableBody.appendChild(row);

                return;
            }

            recentBookings.forEach(booking => {

                const row = document.createElement("tr");

                const values = [
                    booking.id || "—",
                    booking.studentName || "—",
                    booking.registrationNumber || "—",
                    booking.roomId || "—",
                    formatDate(booking.bookingDate)
                ];

                values.forEach(value => {

                    const cell = document.createElement("td");

                    cell.textContent = value;

                    row.appendChild(cell);
                });

                const statusCell = document.createElement("td");

                const statusBadge = createElement(
                    "span",
                    "dashboard-status " +
                    (isActiveBooking(booking)
                        ? "confirmed"
                        : "cancelled"),
                    isActiveBooking(booking)
                        ? "Confirmed"
                        : "Cancelled"
                );

                statusCell.appendChild(statusBadge);
                row.appendChild(statusCell);

                tableBody.appendChild(row);
            });
        }

        function renderBlockDistribution(rooms, activeRoomIds) {

            const container = document.getElementById(
                "block-distribution"
            );

            if (!container) return;

            container.replaceChildren();

            ["A", "B", "C", "D"].forEach(block => {

                const blockRooms = rooms.filter(
                    room => room.block === block
                );

                const occupied = blockRooms.filter(
                    room => activeRoomIds.has(room.id)
                ).length;

                const total = blockRooms.length;

                const percentage = total
                    ? (occupied / total) * 100
                    : 0;

                const wrapper = createElement(
                    "div",
                    "block-stat"
                );

                const header = createElement(
                    "div",
                    "block-stat-header"
                );

                const name = createElement(
                    "span",
                    "",
                    "Block " + block
                );

                const figures = createElement(
                    "strong",
                    "",
                    occupied.toLocaleString("en-KE") +
                    " / " +
                    total.toLocaleString("en-KE") +
                    " occupied"
                );

                header.append(name, figures);

                const progress = createElement(
                    "div",
                    "block-progress"
                );

                const fill = createElement(
                    "div",
                    "block-progress-fill"
                );

                fill.style.width = percentage + "%";

                progress.appendChild(fill);
                wrapper.append(header, progress);

                container.appendChild(wrapper);
            });
        }

        async function updateDashboard() {

            const bookings = getBookings();

            const activeBookings = bookings.filter(
                isActiveBooking
            );

            const cancelledBookings = bookings.filter(
                booking => booking.status === "cancelled"
            );

            // Count each occupied room only once.
            const activeRoomIds = new Set(
                activeBookings
                    .map(booking => booking.roomId)
                    .filter(Boolean)
            );

            try {

                const rooms = await loadRooms();

                const totalRooms = rooms.length;

                const occupiedRooms = rooms.filter(
                    room => activeRoomIds.has(room.id)
                ).length;

                const availableRooms = totalRooms - occupiedRooms;

                const availableCapacity = rooms
                    .filter(room => !activeRoomIds.has(room.id))
                    .reduce(
                        (sum, room) => sum + Number(room.capacity || 0),
                        0
                    );

                const occupancy = totalRooms
                    ? (occupiedRooms / totalRooms) * 100
                    : 0;

                setDashboardValue(
                    "dashboard-total-rooms",
                    totalRooms
                );

                setDashboardValue(
                    "dashboard-available-rooms",
                    availableRooms
                );

                setDashboardValue(
                    "dashboard-occupied-rooms",
                    occupiedRooms
                );

                setDashboardValue(
                    "dashboard-active-bookings",
                    activeBookings.length
                );

                setDashboardValue(
                    "dashboard-cancelled-bookings",
                    cancelledBookings.length
                );

                setDashboardValue(
                    "dashboard-available-capacity",
                    availableCapacity
                );

                setText(
                    "occupancy-percentage",
                    occupancy.toFixed(1) + "%"
                );

                const circle = document.getElementById(
                    "occupancy-circle"
                );

                if (circle) {

                    const degrees = occupancy * 3.6;

                    circle.style.background =
                        `conic-gradient(#2563EB 0deg, #2563EB ${degrees}deg, ` +
                        `#E2E8F0 ${degrees}deg, #E2E8F0 360deg)`;
                }

                renderBlockDistribution(rooms, activeRoomIds);

                renderRecentDashboardBookings(bookings);

            } catch (error) {

                console.error("Dashboard error:", error);

                const distribution = document.getElementById(
                    "block-distribution"
                );

                if (distribution) {
                    distribution.textContent =
                        "Unable to load room statistics. Check rooms.json and use Live Server.";
                }

                const tableBody = document.getElementById(
                    "dashboard-recent-bookings"
                );

                if (tableBody) {
                    tableBody.textContent =
                        "Room data could not be loaded.";
                }
            }
        }

        updateDashboard();

        window.addEventListener("focus", updateDashboard);

        window.addEventListener("storage", event => {

            if (event.key === BOOKINGS_KEY) {
                updateDashboard();
            }
        });
    }

    /* =====================================================
       10. BOOKING RECEIPT — STAGE 9
    ===================================================== */

    const receiptContent = document.getElementById(
        "receipt-content"
    );

    if (receiptContent) {

        const receiptMessage = document.getElementById(
            "receipt-message"
        );

        const receiptActions = document.getElementById(
            "receipt-actions"
        );

        const printButton = document.getElementById(
            "print-receipt"
        );

        function displayReceiptError(message) {

            if (receiptMessage) {

                receiptMessage.textContent = message;
                receiptMessage.classList.add("error");
                receiptMessage.hidden = false;
            }

            receiptContent.hidden = true;

            if (receiptActions) {
                receiptActions.hidden = true;
            }
        }

        async function loadReceipt() {

            const parameters = new URLSearchParams(
                window.location.search
            );

            const bookingReference = parameters.get("booking");

            if (!bookingReference) {

                displayReceiptError(
                    "No booking reference was supplied. Open My Bookings and select a receipt."
                );

                return;
            }

            const bookings = getBookings();

            const booking = bookings.find(
                item => item.id === bookingReference
            );

            if (!booking) {

                displayReceiptError(
                    "Booking record not found. Please open the receipt in the browser where the booking was created."
                );

                return;
            }

            let room;

            try {

                const rooms = await loadRooms();

                room = rooms.find(
                    item => item.id === booking.roomId
                );

                if (!room) {
                    throw new Error("Room not found.");
                }

            } catch (error) {

                console.error("Receipt room error:", error);

                displayReceiptError(
                    "Unable to load room information. Check that rooms.json is available."
                );

                return;
            }

            const cancelled = booking.status === "cancelled";

            setText("receipt-reference", booking.id);

            setText(
                "receipt-date",
                formatDateTime(booking.bookingDate)
            );

            setText(
                "receipt-student-name",
                booking.studentName
            );

            setText(
                "receipt-registration",
                booking.registrationNumber
            );

            setText(
                "receipt-email",
                booking.email
            );

            setText(
                "receipt-phone",
                booking.phone
            );

            setText("receipt-block", room.block);

            setText("receipt-floor", room.floor);

            setText("receipt-room", booking.roomId);

            setText(
                "receipt-capacity",
                room.capacity + " Students"
            );

            setText(
                "receipt-price",
                formatCurrency(
                    booking.price !== undefined
                        ? booking.price
                        : room.price
                )
            );

            const status = document.getElementById(
                "receipt-status"
            );

            if (status) {

                status.textContent = cancelled
                    ? "CANCELLED"
                    : "CONFIRMED";

                status.classList.toggle(
                    "cancelled",
                    cancelled
                );
            }

            if (receiptMessage) {
                receiptMessage.hidden = true;
            }

            receiptContent.hidden = false;

            if (receiptActions) {
                receiptActions.hidden = false;
            }
        }

        if (printButton) {

            printButton.addEventListener("click", () => {
                window.print();
            });
        }

        loadReceipt();
    }

    /* =====================================================
       11. INITIAL STORAGE SYNCHRONIZATION
    ===================================================== */

    synchronizeBookedRooms();

    console.log(
        "Hostel Booking System JavaScript loaded successfully."
    );

});
