// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract BlockPay {
    address payable public immutable merchant = payable(msg.sender);
    uint256 public constant price = 0.001 ether;

    mapping(bytes32 => bool) public paid;
    event PaymentReceived(
        bytes32 indexed id, address indexed actor, uint256 amount, uint8 step
    );

    function pay(bytes32 id) external payable {
        require(id != 0 && !paid[id], "Invalid or paid");
        require(msg.value == price, "Wrong price");
        paid[id] = true;
        (bool ok,) = merchant.call{value: msg.value}("");
        require(ok, "Transfer failed");
        emit PaymentReceived(id, msg.sender, msg.value, 1);
    }
}
