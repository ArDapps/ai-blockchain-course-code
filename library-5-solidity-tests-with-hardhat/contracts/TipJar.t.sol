// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { Test } from "forge-std/Test.sol";
import { TipJar } from "./TipJar.sol";

contract TipJarTest is Test {
    TipJar jar;
    address helper = makeAddr("helper");
    address guest = makeAddr("guest");

    function setUp() public {
        jar = new TipJar(helper);
        vm.deal(guest, 1 ether);
    }

    receive() external payable {}

    function test_helper() public view {
        assertEq(jar.helper(), helper);
    }

    function test_tip() public {
        vm.prank(guest);
        jar.tip{value: 100}();
        assertEq(address(jar).balance, 100);
    }

    function test_emptyTip() public {
        vm.expectRevert("an empty tip");
        jar.tip{value: 0}();
    }

    function test_onlyTheOwnerOpens() public {
        vm.prank(guest);
        vm.expectRevert("not the owner");
        jar.open();
    }

    function test_openAfterAWeek() public {
        vm.prank(guest);
        jar.tip{value: 100}();

        vm.expectRevert("too early");
        jar.open();

        vm.warp(jar.opensAt());
        jar.open();
        assertEq(helper.balance, 10);
        assertEq(address(jar).balance, 0);
    }

    function test_tipIsAnnounced() public {
        vm.expectEmit();
        emit TipJar.Tip(guest, 100);
        vm.prank(guest);
        jar.tip{value: 100}();
    }

    function testFuzz_nothingIsLost(uint256 amount) public view {
        amount = bound(amount, 0, 1_000_000 ether);
        (uint256 mine, uint256 theirs) = jar.share(amount);
        assertEq(mine + theirs, amount);
    }
}
