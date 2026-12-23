package com.iprocure.platform;

import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.Optional;
import java.util.UUID;
import org.springframework.http.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController @Validated @RequestMapping("/api/v1/organisations/{organisationId}/catalogue-imports") class CatalogueImportController {
  private final CatalogueImportService imports;private final PermissionService permissions;
  CatalogueImportController(CatalogueImportService imports,PermissionService permissions){this.imports=imports;this.permissions=permissions;}
  @GetMapping("/templates/{kind}.csv") ResponseEntity<String> template(@PathVariable UUID organisationId,@PathVariable String kind,Authentication auth){require(auth,organisationId,kind);return ResponseEntity.ok().contentType(MediaType.parseMediaType("text/csv; charset=UTF-8")).header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=iprocure-"+kind.toLowerCase()+"-template.csv").body(imports.template(kind));}
  @PostMapping(value="/previews",consumes=MediaType.MULTIPART_FORM_DATA_VALUE) ResponseEntity<ImportPreview> preview(@PathVariable UUID organisationId,@RequestParam String kind,@RequestPart("file") MultipartFile file,Authentication auth) throws IOException{require(auth,organisationId,kind);return ResponseEntity.status(HttpStatus.CREATED).body(imports.preview(organisationId,auth.getName(),kind,file.getOriginalFilename(),file.getBytes()));}
  @PostMapping("/{batchId}/confirmations") ImportPreview confirm(@PathVariable UUID organisationId,@PathVariable UUID batchId,Authentication auth,HttpServletRequest request){ImportPreview batch=imports.get(organisationId,batchId);require(auth,organisationId,batch.kind());return imports.confirm(organisationId,batchId,auth.getName(),Optional.ofNullable(request.getHeader("X-Correlation-Id")).orElse(UUID.randomUUID().toString()));}
  @GetMapping("/{batchId}") ImportPreview get(@PathVariable UUID organisationId,@PathVariable UUID batchId,Authentication auth){ImportPreview batch=imports.get(organisationId,batchId);require(auth,organisationId,batch.kind());return batch;}
  @GetMapping PageResponse<ImportPreview> history(@PathVariable UUID organisationId,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size,Authentication auth){if(!permissions.has(auth.getName(),organisationId,Permission.CATALOGUE_MANAGE)&&!permissions.has(auth.getName(),organisationId,Permission.SUPPLIER_MANAGE))throw new AccessDeniedException("Not authorised");if(page<0||size<1||size>100)throw new InvalidRequestException("Invalid page or size");return PageResponse.of(imports.history(organisationId,page,size),x->x);}
  private void require(Authentication auth,UUID org,String kind){Permission permission=switch(kind){case "PRODUCT"->Permission.CATALOGUE_MANAGE;case "LISTING"->Permission.SUPPLIER_MANAGE;default->throw new InvalidRequestException("Invalid import kind");};if(!permissions.has(auth.getName(),org,permission))throw new AccessDeniedException("Not authorised");}
}
