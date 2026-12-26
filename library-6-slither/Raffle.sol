// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Raffle {
    address public immutable owner = msg.sender;
    address[] public players;
    mapping(address => uint256) public paid;

    function join() external payable {
        require(msg.value == 0.01 ether, "a ticket is 0.01 ether");
        players.push(msg.sender);
        paid[msg.sender] += msg.value;
    }

    function leave() external {
        uint256 amount = paid[msg.sender];
        require(amount > 0, "no ticket");
        paid[msg.sender] = 0;
        // slither-disable-next-line low-level-calls
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "not sent");
    }

    function draw() external {
        require(msg.sender == owner, "not the owner");
        uint256 winner = block.timestamp % players.length;
        address lucky = players[winner];
        require(paid[lucky] > 0, "has left, draw again");
        payable(lucky).transfer(address(this).balance);
    }
}
