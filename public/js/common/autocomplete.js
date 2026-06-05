(function ($) {
    $.fn.initializeAutocomplete = function (url, minLength, onSelect) {
        return this.each(function () {
            const $input = $(this);

            $input
                .autocomplete({
                    source: function (request, response) {
                        let companyId = $('meta[name="company-id"]').attr(
                            "content"
                        );
                        if (companyId === "ALL") {
                            const storedCompanyId =
                                localStorage.getItem("company_id");
                            if (storedCompanyId) {
                                companyId = storedCompanyId;
                            }
                        }

                        $.ajax({
                            url: url,
                            dataType: "json",
                            data: {
                                search: request.term,
                                ...(companyId &&
                                companyId.toLowerCase() !== "all"
                                    ? { company: companyId }
                                    : {}),
                            },
                            success: function (data) {
                                response(
                                    data.map((item) => ({
                                        ...item,
                                        label: item.label,
                                        value: item.id,
                                    }))
                                );
                            },
                        });
                    },
                    minLength: minLength,
                    focus: function (event, ui) {
                        $input.val(ui.item.label);
                        return false;
                    },
                    select: function (event, ui) {
                        if (typeof onSelect === "function") {
                            onSelect.call(this, ui.item);
                        }
                        return false;
                    },
                    open: function () {
                        const $ul = $input.autocomplete("widget");
                        $ul.css({ width: $input.outerWidth() + "px" });
                    },
                })
                .autocomplete("instance")._renderItem = function (ul, item) {
                let html = "";
                if (item.code) {
                    html += `<span class="text-muted ms-2">${item.code} - </span>`;
                }
                html += `<span>${item.label}</span>`;
                if (item.company) {
                    html += `<span class="text-muted ms-2"> (${item.company})</span>`;
                }
                return $("<li>")
                    .append(html)
                    .addClass("list-group-item list-group-item-action")
                    .appendTo(ul.addClass("list-group"));
            };
        });
    };
})(jQuery);
