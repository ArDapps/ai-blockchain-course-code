// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Registry {
    struct Record {
        string name;
        string version;
        bytes32 model;
        bytes32 data;
    }

    struct Entry {
        Record record;
        address maker;
        uint256 time;
    }

    mapping(bytes32 model => Entry) public entries;

    event Registered(
        bytes32 indexed model,
        bytes32 indexed data,
        address indexed maker
    );

    function hashOf(Record calldata record) public view returns (bytes32) {
        return keccak256(abi.encode(block.chainid, address(this), record));
    }

    function register(
        Record calldata record,
        address maker,
        bytes calldata signature
    ) external {
        bytes32 digest = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", hashOf(record))
        );
        bytes32 r = bytes32(signature[0:32]);
        bytes32 s = bytes32(signature[32:64]);
        uint8 v = uint8(signature[64]);
        require(maker != address(0), "no maker");
        require(ecrecover(digest, v, r, s) == maker, "bad signature");
        require(entries[record.model].time == 0, "already registered");
        entries[record.model] = Entry(record, maker, block.timestamp);
        emit Registered(record.model, record.data, maker);
    }
}
