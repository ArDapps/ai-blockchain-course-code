// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract TipJar {
    address public owner = msg.sender;
    address public helper;
    uint256 public opensAt = block.timestamp + 7 days;

    event Tip(address from, uint256 amount);

    constructor(address helper_) {
        helper = helper_;
    }

    function tip() external payable {
        require(msg.value > 0, "an empty tip");
        emit Tip(msg.sender, msg.value);
    }

    function share(uint256 amount) public pure returns (uint256 mine, uint256 theirs) {
        mine = amount * 90 / 100;
        theirs = amount - mine;
    }

    function open() external {
        require(msg.sender == owner, "not the owner");
        require(block.timestamp >= opensAt, "too early");
        (uint256 mine, uint256 theirs) = share(address(this).balance);
        send(owner, mine);
        send(helper, theirs);
    }

    function send(address to, uint256 amount) private {
        (bool ok, ) = to.call{value: amount}("");
        require(ok, "not sent");
    }
}
