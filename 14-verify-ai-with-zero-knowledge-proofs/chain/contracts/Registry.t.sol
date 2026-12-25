// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { Test } from "forge-std/Test.sol";
import { Registry } from "./Registry.sol";

contract RegistryTest is Test {
    uint256 key = 0xA11CE;
    Registry registry = new Registry();
    Registry.Record record = Registry.Record({
        name: "wallet-risk",
        version: "model-1",
        model: bytes32(uint256(1)),
        data: bytes32(uint256(2))
    });

    function sign() internal view returns (bytes memory) {
        bytes32 digest = keccak256(
            abi.encodePacked(
                "\x19Ethereum Signed Message:\n32",
                registry.hashOf(record)
            )
        );
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(key, digest);
        return abi.encodePacked(r, s, v);
    }

    function test_register() public {
        registry.register(record, vm.addr(key), sign());
        (, address maker, uint256 time) = registry.entries(record.model);
        assertEq(maker, vm.addr(key));
        assertEq(time, block.timestamp);
    }

    function test_changed() public {
        bytes memory signature = sign();
        record.version = "model-2";
        vm.expectRevert("bad signature");
        registry.register(record, vm.addr(key), signature);
    }

    function test_nobody() public {
        vm.expectRevert("no maker");
        registry.register(record, address(0), new bytes(65));
    }
}
