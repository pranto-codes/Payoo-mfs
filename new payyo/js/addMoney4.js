document
  .getElementById("btn_addMoney")
  .addEventListener("click", function (event) {
    event.preventDefault();

    const addMoney = getInputFieldValueById("input_addMoney");
    const pin = getInputFieldValueById("pin");

    if (isNaN(addMoney) || addMoney <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    if (pin === 1234) {
      const balance = getTextFieldValueById("balance");

      const newBalance = addMoney + balance;

      document.getElementById("balance").innerText = newBalance;

      const p = document.createElement("p");
      p.innerText = `Added: ${addMoney} BDT. Your new account balance: ${newBalance} BDT`;

      document.getElementById("transaction_container").appendChild(p);

      document.getElementById("input_addMoney").value = "";
      document.getElementById("pin").value = "";
    } else {
      alert("Failed to add money. Incorrect PIN.");
    }
  });
