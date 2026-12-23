package com.iprocure.platform;

import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service class SupplierDocumentService {
  private final SupplierDocumentRepository documents; private final SupplierService suppliers; private final SupplierDocumentStorage storage;
  private final IdentityService identities; private final AuditService audit;
  SupplierDocumentService(SupplierDocumentRepository documents,SupplierService suppliers,SupplierDocumentStorage storage,IdentityService identities,AuditService audit){this.documents=documents;this.suppliers=suppliers;this.storage=storage;this.identities=identities;this.audit=audit;}
  @Transactional SupplierDocument upload(UUID organisationId,String subject,String type,String filename,String mime,byte[] data,String correlation){
    if(data==null||data.length==0||data.length>10*1024*1024)throw new InvalidRequestException("Document size must be between 1 byte and 10 MiB");
    if(filename==null||filename.isBlank()||filename.length()>255||filename.contains("/")||filename.contains("\\"))throw new InvalidRequestException("Invalid filename");
    if(!List.of("BUSINESS_REGISTRATION","TAX","LICENCE","OTHER").contains(type))throw new InvalidRequestException("Unsupported document type");
    boolean pdf=mime.equals("application/pdf")&&data.length>4&&data[0]=='%'&&data[1]=='P'&&data[2]=='D'&&data[3]=='F';
    boolean png=mime.equals("image/png")&&data.length>8&&(data[0]&255)==137&&data[1]=='P'&&data[2]=='N'&&data[3]=='G';
    boolean jpeg=mime.equals("image/jpeg")&&data.length>3&&(data[0]&255)==255&&(data[1]&255)==216&&(data[2]&255)==255;
    if(!(pdf||png||jpeg))throw new InvalidRequestException("Only PDF, PNG and JPEG documents are accepted");
    SupplierProfile supplier=suppliers.get(organisationId); UserAccount actor=identities.resolve(subject);
    StoredSupplierDocument stored=storage.store(new UploadSupplierDocument(filename,mime,data.length,data));
    SupplierDocument document=documents.save(new SupplierDocument(supplier,type,filename,mime,data.length,stored.storageKey(),actor));
    audit.record(organisationId,actor.id,"SUPPLIER_DOCUMENT_UPLOADED","SUPPLIER_DOCUMENT",document.id,correlation);return document;
  }
  List<SupplierDocument> list(UUID organisationId){suppliers.get(organisationId);return documents.findBySupplierProfileOrganisationIdOrderByCreatedAtDesc(organisationId);}
  byte[] read(UUID organisationId,UUID documentId){SupplierDocument d=documents.findByIdAndSupplierProfileOrganisationId(documentId,organisationId).orElseThrow(()->new NotFoundException("Document not found"));if(d.status!=SupplierDocumentStatus.AVAILABLE)throw new NotFoundException("Document not available");return storage.read(d.storageKey);}
  SupplierDocument get(UUID organisationId,UUID documentId){return documents.findByIdAndSupplierProfileOrganisationId(documentId,organisationId).orElseThrow(()->new NotFoundException("Document not found"));}
  List<SupplierDocument> listForReview(UUID supplierId){return documents.findBySupplierProfileIdOrderByCreatedAtDesc(supplierId);}
  SupplierDocument getForReview(UUID supplierId,UUID documentId){return documents.findByIdAndSupplierProfileId(documentId,supplierId).orElseThrow(()->new NotFoundException("Document not found"));}
  byte[] readForReview(UUID supplierId,UUID documentId){SupplierDocument document=getForReview(supplierId,documentId);if(document.status!=SupplierDocumentStatus.AVAILABLE)throw new NotFoundException("Document not available");return storage.read(document.storageKey);}
}
