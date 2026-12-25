// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { Test } from "forge-std/Test.sol";
import { Oracle } from "./Oracle.sol";

contract OracleTest is Test {
    uint256 key = 0xA11CE;
    Oracle oracle;

    function setUp() public {
        oracle = new Oracle(vm.addr(key));
    }

    function test_ask() public {
        vm.expectEmit();
        emit Oracle.Asked(1, address(7));
        assertEq(oracle.ask(address(7)), 1);
    }

    function test_hash() public view {
        assertNotEq(oracle.hashOf(1, "yes"), oracle.hashOf(2, "yes"));
    }

    function sign(
        uint256 signer,
        string memory text
    ) internal view returns (bytes memory) {
        bytes32 hash = oracle.hashOf(1, text);
        bytes32 digest = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", hash)
        );
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(signer, digest);
        return abi.encodePacked(r, s, v);
    }

    function test_answer_signed() public {
        oracle.ask(address(7));
        oracle.answer(1, "yes", sign(key, "yes"));
        assertEq(oracle.answers(1), "yes");
    }

    function test_answer_forged() public {
        oracle.ask(address(7));
        bytes memory forged = sign(0xB0B, "yes");
        vm.expectRevert("bad signature");
        oracle.answer(1, "yes", forged);
    }

    function test_answer_changed() public {
        oracle.ask(address(7));
        bytes memory signature = sign(key, "yes");
        vm.expectRevert("bad signature");
        oracle.answer(1, "no", signature);
    }
}
