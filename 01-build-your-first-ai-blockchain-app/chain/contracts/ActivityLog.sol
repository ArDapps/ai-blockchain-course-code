// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract ActivityLog {
    mapping(address wallet => uint256 total) public transfers;

    event Recorded(address indexed wallet, uint256 count);

    function record(uint256 count) external {
        require(count > 0, "Nothing to record");
        transfers[msg.sender] += count;
        emit Recorded(msg.sender, count);
    }
}
