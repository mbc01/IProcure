package com.iprocure.platform;

/** Boundary for an approved private object-store adapter; no local disk fallback is permitted. */
interface SupplierDocumentStorage {
  StoredSupplierDocument store(UploadSupplierDocument command);
  byte[] read(String storageKey);
}
record UploadSupplierDocument(String filename,String contentType,long sizeBytes,byte[] content) {}
record StoredSupplierDocument(String storageKey) {}
class StorageUnavailableException extends RuntimeException { StorageUnavailableException(){super("Supplier document storage is not configured");} }
