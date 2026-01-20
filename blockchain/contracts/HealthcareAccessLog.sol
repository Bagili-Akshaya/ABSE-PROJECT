// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract HealthcareAccessLog {
    
    // Enum for Access Types
    enum AccessType {
        READ,           // Authorized decryption/view
        SEARCH,         // Search attempt (even if 0 results)
        FAILED,         // Unauthorized access attempt (policy mismatch)
        CREATED         // New record created
    }

    struct AccessEvent {
        bytes32 recordIdHash;    // Hash of the Record ID
        bytes32 userIdHash;      // Hash of the User ID
        uint256 timestamp;       // Block timestamp
        AccessType accessType;   // Type of access
        string reason;           // Masked reason or status message
    }

    // List of all events for auditing
    AccessEvent[] public accessLogs;

    // Events to emit for external listeners (Web3.py)
    event RecordCreated(bytes32 indexed recordIdHash, bytes32 indexed doctorIdHash, uint256 timestamp);
    event AuthorizedAccess(bytes32 indexed recordIdHash, bytes32 indexed userIdHash, uint256 timestamp);
    event UnauthorizedAccessAttempt(bytes32 indexed recordIdHash, bytes32 indexed userIdHash, string reason, uint256 timestamp);

    // Logging function
    function logAccess(
        bytes32 _recordIdHash,
        bytes32 _userIdHash,
        AccessType _accessType,
        string memory _reason
    ) public {
        AccessEvent memory newEvent = AccessEvent({
            recordIdHash: _recordIdHash,
            userIdHash: _userIdHash,
            timestamp: block.timestamp,
            accessType: _accessType,
            reason: _reason
        });

        accessLogs.push(newEvent);

        if (_accessType == AccessType.CREATED) {
            emit RecordCreated(_recordIdHash, _userIdHash, block.timestamp);
        } else if (_accessType == AccessType.READ) {
            emit AuthorizedAccess(_recordIdHash, _userIdHash, block.timestamp);
        } else if (_accessType == AccessType.FAILED) {
            emit UnauthorizedAccessAttempt(_recordIdHash, _userIdHash, _reason, block.timestamp);
        }
        // SEARCH events might not always need an emit if we only care about outcomes, but let's keep it simple.
    }

    function getLogCount() public view returns (uint256) {
        return accessLogs.length;
    }

    function getLog(uint256 index) public view returns (AccessEvent memory) {
        require(index < accessLogs.length, "Index out of bounds");
        return accessLogs[index];
    }
}
