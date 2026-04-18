document.addEventListener("DOMContentLoaded", () => {

    const filterButtons = document.querySelectorAll(".filter");
    const cardsContainer = document.querySelector(".cards");

    function applyFilter(category) {
        const cards = document.querySelectorAll(".card");

        cards.forEach(card => {
            const catElement = card.querySelector(".category");
            const cardCategory = catElement ? catElement.textContent.trim() : "";

            if (category === "all" || cardCategory === category) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });
    }

    // обработка кнопок фильтра
    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const category = btn.dataset.category;

            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            applyFilter(category);
        });
    });

});
