document.addEventListener("DOMContentLoaded", () => {

    const floorButtons = document.querySelectorAll(".floor-btn");
    const floors = document.querySelectorAll(".floor");
    const searchInput = document.getElementById("storeSearch");

    //  Переключение этажей 
    floorButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const floor = btn.dataset.floor;

            floors.forEach(f => f.classList.add("hidden"));
            document.getElementById("floor-" + floor).classList.remove("hidden");

            floorButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
        });
    });

    //  Поиск магазина 
    searchInput.addEventListener("input", () => {
        const value = searchInput.value.trim().toLowerCase();

        if (!value.length) {
            clearHighlights();
            return;
        }

        let foundStore = null;
        let foundFloor = null;

        floors.forEach(floor => {
            const stores = floor.querySelectorAll(".store");
            stores.forEach(store => {

                if (store.dataset.name.toLowerCase().includes(value)) {
                    foundStore = store;
                    foundFloor = floor;
                }
            });
        });

        if (foundFloor) {
            openFloor(foundFloor.id.split("-")[1]);
            highlight(foundStore);
        }
    });

    // Открыть этаж по номеру
    function openFloor(num) {
        floors.forEach(f => f.classList.add("hidden"));
        document.getElementById("floor-" + num).classList.remove("hidden");

        floorButtons.forEach(b => b.classList.remove("active"));
        document.querySelector(`[data-floor="${num}"]`).classList.add("active");
    }

    function highlight(store) {
        clearHighlights();
        if (store) store.classList.add("highlight");
    }

    function clearHighlights() {
        document.querySelectorAll(".highlight").forEach(el => el.classList.remove("highlight"));
    }
});
