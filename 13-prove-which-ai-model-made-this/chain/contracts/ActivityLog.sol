// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract ActivityLog {
    mapping(address wallet => uint256 total) public transfers;
    mapping(address wallet => uint256 total) public peers;
    mapping(address wallet => mapping(address peer => bool seen)) private met;

    event Recorded(address indexed wallet, address indexed peer);

    function record(address peer) external {
        transfers[msg.sender] += 1;
        if (!met[msg.sender][peer]) {
            met[msg.sender][peer] = true;
            peers[msg.sender] += 1;
        }
        emit Recorded(msg.sender, peer);
    }
}
