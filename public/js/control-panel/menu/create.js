function togglePositionFields(parent_id) {
    if (parent_id == 0 || parent_id == null) {
        $("#position_parent").prop("disabled", false);
        $("#position_child").prop("disabled", true);
        $("#position_child").val("");
    } else {
        $("#position_parent").prop("disabled", true);
        $("#position_parent").val("");
        $("#position_child").prop("disabled", false);
    }
}

$(document).on("click", "#btn-cancel", function () {
    window.location.href = "/control-panel/menu";
});

$(document).on("change", ".iconpicker", function (e) {
    console.log(e.icon);
    $("#icon").val(e.icon);
});

$(document).on("change", "#parent_id", function () {
    var parent_id = $(this).val();
    togglePositionFields(parent_id);
});

togglePositionFields($("#parent_id").val());
