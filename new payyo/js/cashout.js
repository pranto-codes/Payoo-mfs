document
  .getElementById("btn_cashout")
  .addEventListener("click", function (event) {
    event.preventDefault();

    const cashout = getInputFieldValueById("input_cashout");
    const cashoutPin = getInputFieldValueById("cashout_pin");

    if (isNaN(cashout) || cashout <= 0) {
      alert("Please enter a valid withdrawal amount");
      return;
    }

    if (cashoutPin === 1234) {
      const balance = getTextFieldValueById("balance");

      if (cashout > balance) {
        alert("Insufficient balance");
        return;
      }

      const newBalance = balance - cashout;

      document.getElementById("balance").innerText = newBalance;

      const div = document.createElement("div");

      div.innerHTML = `
        <h4>Cash Out</h4>
        <p>${cashout} BDT withdrawn from your account.
        Your new account balance: ${newBalance} BDT</p>
      `;

      document.getElementById("transaction_container").appendChild(div);

      document.getElementById("input_cashout").value = "";
      document.getElementById("cashout_pin").value = "";
    } else {
      alert("Incorrect PIN. Withdrawal failed.");
    }
  });
