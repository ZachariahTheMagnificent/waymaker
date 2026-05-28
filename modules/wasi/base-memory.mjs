import { AlignmentError } from "./errors.mjs";

export class BaseMemory {
    dataview;

    constructor(memory) {
        this.dataview = new DataView(memory);
    }

    enforce16BitAlignment(offset) {
        if (offset % 2 != 0) {
            throw new AlignmentError();
        }
    }

    enforce32BitAlignment(offset) {
        if (offset % 4 != 0) {
            throw new AlignmentError();
        }
    }

    enforce64BitAlignment(offset) {
        if (offset % 8 != 0) {
            throw new AlignmentError();
        }
    }

    readUint8(offset) {
        return this.dataview.getUint8(offset);
    }

    readInt8(offset) {
        return this.dataview.getInt8(offset);
    }

    readUint16(offset) {
        return this.dataview.getUint16(offset, true);
    }

    readInt16(offset) {
        return this.dataview.getInt16(offset, true);
    }

    readUint32(offset) {
        return this.dataview.getUint32(offset, true);
    }

    readInt32(offset) {
        return this.dataview.getInt32(offset, true);
    }

    readUint64(offset) {
        return this.dataview.getBigUint64(offset, true);
    }

    readInt64(offset) {
        return this.dataview.getBigInt64(offset, true);
    }

    readFloat32(offset) {
        return this.dataview.getFloat32(offset, true);
    }

    readFloat64(offset) {
        return this.dataview.getFloat64(offset, true);
    }

    writeUint8(offset, value) {
        this.dataview.setUint8(offset, value);
    }

    writeInt8(offset, value) {
        this.dataview.setInt8(offset, value);
    }

    writeUint16(offset, value) {
        this.dataview.setUint16(offset, value, true);
    }

    writeInt16(offset, value) {
        this.dataview.setInt16(offset, value, true);
    }

    writeUint32(offset, value) {
        this.dataview.setUint32(offset, value, true);
    }

    writeInt32(offset, value) {
        this.dataview.setInt32(offset, value, true);
    }

    writeUint64(offset, value) {
        this.dataview.setBigUint64(offset, value, true);
    }

    writeInt64(offset, value) {
        this.dataview.setBigInt64(offset, value, true);
    }

    writeFloat32(offset, value) {
        this.dataview.setFloat32(offset, value, true);
    }

    writeFloat64(offset, value) {
        this.dataview.setFloat64(offset, value, true);
    }
}

export default BaseMemory;