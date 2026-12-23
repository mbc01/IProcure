package com.iprocure.platform;

import java.net.URI;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

@Configuration class SupplierStorageConfiguration {
  @Bean SupplierDocumentStorage supplierDocumentStorage(
      @Value("${app.storage.bucket:}") String bucket,
      @Value("${app.storage.region:}") String region,
      @Value("${app.storage.endpoint:}") String endpoint) {
    if (bucket.isBlank() || region.isBlank()) return new SupplierDocumentStorage() {
      public StoredSupplierDocument store(UploadSupplierDocument command){throw new StorageUnavailableException();}
      public byte[] read(String key){throw new StorageUnavailableException();}
    };
    var builder = S3Client.builder().region(Region.of(region));
    if (!endpoint.isBlank()) builder.endpointOverride(URI.create(endpoint)).forcePathStyle(true);
    return new S3SupplierDocumentStorage(builder.build(), bucket);
  }
}
final class S3SupplierDocumentStorage implements SupplierDocumentStorage {
  private final S3Client client; private final String bucket;
  S3SupplierDocumentStorage(S3Client client,String bucket){this.client=client;this.bucket=bucket;}
  public StoredSupplierDocument store(UploadSupplierDocument command){
    String key="supplier-documents/"+UUID.randomUUID();
    client.putObject(PutObjectRequest.builder().bucket(bucket).key(key).contentType(command.contentType())
      .contentLength(command.sizeBytes()).build(),RequestBody.fromBytes(command.content()));
    return new StoredSupplierDocument(key);
  }
  public byte[] read(String key){return client.getObjectAsBytes(GetObjectRequest.builder().bucket(bucket).key(key).build()).asByteArray();}
}
