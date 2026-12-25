// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { Test } from "forge-std/Test.sol";
import { ActivityLog } from "./ActivityLog.sol";

contract Trap {
    uint256 public calls;

    fallback() external {
        calls += 1;
    }
}

contract ActivityLogTest is Test {
    ActivityLog activity;

    function setUp() public {
        activity = new ActivityLog();
    }

    function testFuzz_claim_transfer_no_caller_limit(
        address caller,
        uint8 times
    ) public {
        for (uint256 i = 0; i < times; i++) {
            vm.prank(caller);
            activity.record(address(1));
        }
        assertEq(activity.transfers(caller), times);
    }

    function testFuzz_claim_met_mapping_unprotected(
        address stranger,
        address peer
    ) public {
        vm.assume(stranger != address(this));
        vm.prank(stranger);
        activity.record(peer);
        assertEq(activity.peers(address(this)), 1, "a stranger changed our peers");
    }

    function test_claim_reentrancy_potential_record() public {
        Trap trap = new Trap();
        activity.record(address(trap));
        assertEq(trap.calls(), 1, "record called the peer");
    }

    function test_claim_overflow_transfer_increment() public {
        bytes32 slot = keccak256(abi.encode(address(this), uint256(0)));
        vm.store(address(activity), slot, bytes32(type(uint256).max));
        activity.record(address(1));
        assertEq(activity.transfers(address(this)), 0, "the count wrapped to zero");
    }

    function test_claim_event_no_security_impact() public {
        vm.expectEmit();
        emit ActivityLog.Recorded(address(this), address(1));
        activity.record(address(1));
    }
}
