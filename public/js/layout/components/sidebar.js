document.addEventListener("DOMContentLoaded", function () {
    const searchMenu = document.getElementById("search-menu");

    searchMenu.oninput = function () {
        // Get keyword typed into search menu.
        const keyword = searchMenu.value;

        // For each menu, check if the menu name contains the keyword.
        document.querySelectorAll("#nav-menu-list li").forEach((li) => {
            let menu = li.textContent.replace(/\s+/g, "").toLowerCase();

            if (menu.includes(keyword)) {
                li.style.display = "block";
            } else {
                li.style.display = "none";
            }
        });
    };
});
