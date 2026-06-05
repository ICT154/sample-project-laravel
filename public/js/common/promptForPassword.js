function promptForPassword(show) {
    if (!show) {
        return Promise.resolve({
            isConfirmed: true,
            value: null,
        });
    }

    return Swal.fire({
        title: "Please enter your password",
        input: "password",
        inputPlaceholder: "Enter your password",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Submit",
        cancelButtonText: "Cancel",
        preConfirm: (password) => {
            if (!password) {
                Swal.showValidationMessage("Password is required");
            }
            return password;
        },
    });
}

window.promptForPassword = promptForPassword;
