// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Oracle {
    address public worker;
    uint256 public asked;
    mapping(uint256 id => address wallet) public wallets;
    mapping(uint256 id => string text) public answers;

    event Asked(uint256 indexed id, address indexed wallet);
    event Answered(uint256 indexed id, string text, bytes signature);

    constructor(address chosen) {
        worker = chosen;
    }

    function ask(address wallet) external returns (uint256) {
        asked += 1;
        wallets[asked] = wallet;
        emit Asked(asked, wallet);
        return asked;
    }

    function hashOf(uint256 id, string calldata text) public view returns (bytes32) {
        return keccak256(abi.encode(address(this), id, text));
    }

    function answer(
        uint256 id,
        string calldata text,
        bytes calldata signature
    ) external {
        bytes32 hash = hashOf(id, text);
        bytes32 digest = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", hash)
        );
        bytes32 r = bytes32(signature[0:32]);
        bytes32 s = bytes32(signature[32:64]);
        uint8 v = uint8(signature[64]);
        require(ecrecover(digest, v, r, s) == worker, "bad signature");
        require(bytes(answers[id]).length == 0, "already answered");
        answers[id] = text;
        emit Answered(id, text, signature);
    }
}
