import { BaseMemory } from "./base-memory.mjs";
import * as aggregates from "./aggregates.mjs";
import * as bitsets from "./bitsets.mjs"
import * as enums from "./enums.mjs";

export class Memory extends BaseMemory {
    readSize(offset) {
        // WASI: Preview 1 spec requires alignment to be enforced.
        this.enforce32BitAlignment(offset);
        return this.readUint32(offset);
    }

    writeSize(offset, value) {
        this.enforce32BitAlignment(offset);
        this.writeUint32(offset, value);
    }

    readFilesize(offset) {
        this.enforce64BitAlignment(offset);
        return this.readUint64(offset);
    }

    writeFilesize(offset, value) {
        this.enforce64BitAlignment(offset);
        this.writeUint64(offset, value);
    }

    readTimestamp(offset) {
        this.enforce64BitAlignment(offset);
        return this.readUint64(offset);
    }

    writeTimestamp(offset, value) {
        this.enforce64BitAlignment(offset);
        this.writeUint64(offset, value);
    }

    readClockId(offset) {
        this.enforce32BitAlignment(offset);
        return new enums.ClockId(this.readUint32(offset));
    }

    writeClockId(offset, value) {
        this.enforce32BitAlignment(offset);
        this.writeUint32(offset, Number(value));
    }

    readErrno(offset) {
        this.enforce16BitAlignment(offset);
        return new enums.Errno(this.readUint16(offset));
    }

    writeErrno(offset, value) {
        this.enforce16BitAlignment(offset);
        this.writeUint16(offset, Number(value));
    }

    readRights(offset) {
        this.enforce64BitAlignment(offset);
        return new bitsets.Rights(this.readUint64(offset));
    }

    writeRights(offset, value) {
        this.enforce64BitAlignment(offset);
        this.writeUint64(offset, Number(value));
    }

    readFd(offset) {
        this.enforce32BitAlignment(offset);
        return this.readInt32(offset);
    }

    writeFd(offset, value) {
        this.enforce32BitAlignment(offset);
        this.writeInt32(offset, value);
    }

    #readIoVec(offset) {
        return new aggregates.IoVec(this.readUint32(offset), this.readUint32(offset + 4));
    }

    #writeIoVec(offset, value) {
        this.writeUint32(offset, value.offset);
        this.writeUint32(offset + 4, value.length);
    }

    #readCIoVec(offset) {
        return new aggregates.CIoVec(this.readUint32(offset), this.readUint32(offset + 4));
    }

    #writeCIoVec(offset, value) {
        this.writeIoVec(offset, value);
    }

    readIoVecList(offset, size) {
        this.enforce32BitAlignment(offset);
        return [...new Array(size).keys.map(i => this.#readIoVec(offset + i * 4))];
    }

    readIoVecList(offset, size) {
        this.enforce32BitAlignment(offset);
        return [...new Array(size).keys.map(i => this.#readIoVec(offset + i * 4))];
    }
}

export default Memory;