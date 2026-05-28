export class AlignmentError extends RangeError {
    constructor(options) {
        super("Offset not aligned to valid address", options);
    }
}

export class OutOfEnumRangeError extends RangeError {
    constructor(enumName, item, options) {
        const itemStr = typeof item === 'string' ? `"${item}"` : `Item index ${item}`;
        super(`${itemStr} not within list of items defined by Enum ${enumName}`, options);
    }
}

export class OutOfBitsetRangeError extends RangeError {
    constructor(flagName, bit, options) {
        super(`${bit} not within list of bits defined by Bitset ${flagName}`, options);
    }
}