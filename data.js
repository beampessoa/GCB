/* ════════════════════════════════════════════════════════════════
   GERENCIAMENTO DE DADOS
   Estruturas, operações e persistência
   ════════════════════════════════════════════════════════════════ */

const DocumentTypes = [
  'Plano da Qualidade',
  'Organograma',
  'Lista de Assinaturas',
  'Procedimento',
  'Procedimento de Inspeção',
  'PCRS',
  'EPS',
  'RQPS',
  'Calibração',
  'Certificado',
  'Treinamento',
  'Lista de Presença',
  'Consumíveis',
  'Materiais',
  'Subcontrato',
  'Outros'
];

const LVSQuestions = [
  { code: '1.1', text: 'A organização possui plano de qualidade aprovado pelo cliente?' },
  { code: '1.2', text: 'O organograma está disponível e atualizado?' },
  { code: '1.3', text: 'Os responsáveis pelos processos estão identificados?' },
  { code: '2.1', text: 'Existem procedimentos documentados para controle de qualidade?' },
  { code: '2.2', text: 'Os procedimentos de inspeção estão definidos?' },
  { code: '2.3', text: 'Há plano de calibração de equipamentos?' },
  { code: '3.1', text: 'Os registros de treinamento estão disponíveis?' },
  { code: '3.2', text: 'Existe comprovação de competência da equipe?' },
  { code: '3.3', text: 'As listas de presença estão arquivadas?' },
  { code: '4.1', text: 'Os certificados de fornecedores são válidos?' },
  { code: '4.2', text: 'Existe matriz de rastreabilidade de materiais?' },
  { code: '4.3', text: 'Os consumíveis estão devidamente identificados?' },
  { code: '5.1', text: 'Existe RQPS (Registro de Qualificação de Pessoal Subcontratado)?' },
  { code: '5.2', text: 'Os subcontratos possuem cláusulas de qualidade?' },
  { code: '5.3', text: 'Há controle sobre os serviços terceirizados?' }
];

class DataManager {
  constructor() {
    this.storageKey = 'peq_data';
    this.initData();
  }

  initData() {
    const stored = localStorage.getItem(this.storageKey);
    if (stored) {
      this.data = JSON.parse(stored);
    } else {
      this.data = this.getDefaultData();
      this.save();
    }
  }

  getDefaultData() {
    return {
      contracts: [
        {
          id: 'CTR-2024-001',
          empresa: 'TechBuild Industrial',
          cliente: 'Petrobras E&P',
          numero: 'PE-2024-1500-A',
          objeto: 'Execução de inspeção de estruturas metálicas',
          fiscal: 'João Silva',
          dataInicio: '2024-01-15',
          dataTermino: '2024-06-15',
          status: 'Ativo',
          dataPublicacao: null,
          documentos: [],
          lvs: []
        },
        {
          id: 'CTR-2024-002',
          empresa: 'ConstructQA Solutions',
          cliente: 'Shell Brasil',
          numero: 'SH-2024-2100-B',
          objeto: 'Serviços de ensaios não destrutivos',
          fiscal: 'Maria Santos',
          dataInicio: '2024-02-01',
          dataTermino: '2024-07-01',
          status: 'Ativo',
          dataPublicacao: null,
          documentos: [],
          lvs: []
        }
      ]
    };
  }

  save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.data));
  }

  /* CONTRATOS */
  getContratos() {
    return this.data.contracts;
  }

  getContrato(id) {
    return this.data.contracts.find(c => c.id === id);
  }

  createContrato(contrato) {
    const newId = `CTR-${new Date().getFullYear()}-${String(this.data.contracts.length + 1).padStart(3, '0')}`;
    contrato.id = newId;
    contrato.documentos = [];
    contrato.lvs = this.initLVSForContract();
    this.data.contracts.push(contrato);
    this.save();
    return newId;
  }

  updateContrato(id, updates) {
    const contrato = this.getContrato(id);
    if (contrato) {
      Object.assign(contrato, updates);
      this.save();
    }
  }

  deleteContrato(id) {
    this.data.contracts = this.data.contracts.filter(c => c.id !== id);
    this.save();
  }

  /* DOCUMENTOS */
  getDocumentos(contratoId) {
    const contrato = this.getContrato(contratoId);
    return contrato?.documentos || [];
  }

  addDocumento(contratoId, documento) {
    const contrato = this.getContrato(contratoId);
    if (contrato) {
      documento.id = `DOC-${Date.now()}`;
      documento.dataCriacao = new Date().toISOString();
      contrato.documentos.push(documento);
      this.save();
      return documento.id;
    }
    return null;
  }

  updateDocumento(contratoId, docId, updates) {
    const contrato = this.getContrato(contratoId);
    if (contrato) {
      const doc = contrato.documentos.find(d => d.id === docId);
      if (doc) {
        Object.assign(doc, updates);
        this.save();
      }
    }
  }

  deleteDocumento(contratoId, docId) {
    const contrato = this.getContrato(contratoId);
    if (contrato) {
      contrato.documentos = contrato.documentos.filter(d => d.id !== docId);
      this.save();
    }
  }

  /* LVS */
  initLVSForContract() {
    return LVSQuestions.map(q => ({
      code: q.code,
      text: q.text,
      situation: 'Sem evidência',
      documents: [],
      evaluation: {
        status: null,
        observations: '',
        date: null,
        auditor: null,
        history: []
      }
    }));
  }

  getLVS(contratoId) {
    const contrato = this.getContrato(contratoId);
    return contrato?.lvs || [];
  }

  getLVSItem(contratoId, code) {
    const lvs = this.getLVS(contratoId);
    return lvs.find(item => item.code === code);
  }

  updateLVSItem(contratoId, code, updates) {
    const contrato = this.getContrato(contratoId);
    if (contrato) {
      const item = contrato.lvs.find(i => i.code === code);
      if (item) {
        Object.assign(item, updates);
        this.save();
      }
    }
  }

  addDocumentToLVS(contratoId, lvsCode, docId) {
    const contrato = this.getContrato(contratoId);
    if (contrato) {
      const item = contrato.lvs.find(i => i.code === lvsCode);
      const doc = contrato.documentos.find(d => d.id === docId);
      if (item && doc && !item.documents.some(d => d.id === docId)) {
        item.documents.push({ id: docId, nome: doc.nome, tipo: doc.tipo });
        item.situation = 'Evidência apresentada';
        this.save();
      }
    }
  }

  removeDocumentFromLVS(contratoId, lvsCode, docId) {
    const contrato = this.getContrato(contratoId);
    if (contrato) {
      const item = contrato.lvs.find(i => i.code === lvsCode);
      if (item) {
        item.documents = item.documents.filter(d => d.id !== docId);
        if (item.documents.length === 0) {
          item.situation = 'Sem evidência';
        }
        this.save();
      }
    }
  }

  /* AVALIAÇÃO */
  updateLVSEvaluation(contratoId, code, evaluation) {
    const contrato = this.getContrato(contratoId);
    if (contrato) {
      const item = contrato.lvs.find(i => i.code === code);
      if (item) {
        const timestamp = new Date().toISOString();
        item.evaluation.history.push({
          status: item.evaluation.status,
          observations: item.evaluation.observations,
          timestamp: item.evaluation.date
        });
        item.evaluation = {
          status: evaluation.status,
          observations: evaluation.observations,
          date: timestamp,
          auditor: evaluation.auditor,
          history: item.evaluation.history
        };
        
        if (evaluation.status === 'Não atende' || evaluation.status === 'Atende parcialmente') {
          item.situation = 'Pendente';
        }
        this.save();
      }
    }
  }

  /* PUBLICAÇÃO */
  publishPortal(contratoId) {
    const contrato = this.getContrato(contratoId);
    if (contrato) {
      contrato.dataPublicacao = new Date().toISOString();
      this.save();
    }
  }

  getPublishedPortal(contratoId) {
    const contrato = this.getContrato(contratoId);
    if (contrato && contrato.dataPublicacao) {
      return JSON.parse(JSON.stringify(contrato));
    }
    return null;
  }

  /* ESTATÍSTICAS */
  getStatistics(contratoId) {
    const contrato = this.getContrato(contratoId);
    if (!contrato) return null;

    const lvs = contrato.lvs;
    const stats = {
      totalDocumentos: contrato.documentos.length,
      totalItensLVS: lvs.length,
      semEvidencia: lvs.filter(i => i.situation === 'Sem evidência').length,
      evidenciaApresentada: lvs.filter(i => i.situation === 'Evidência apresentada').length,
      pendente: lvs.filter(i => i.situation === 'Pendente').length,
      atende: lvs.filter(i => i.evaluation.status === 'Atende').length,
      atendeParc: lvs.filter(i => i.evaluation.status === 'Atende parcialmente').length,
      naoAtende: lvs.filter(i => i.evaluation.status === 'Não atende').length,
      percentualConcluido: Math.round(
        (lvs.filter(i => i.evaluation.status !== null).length / lvs.length) * 100
      )
    };
    return stats;
  }

  /* FILTROS E BUSCA */
  filterLVS(contratoId, filter) {
    const lvs = this.getLVS(contratoId);
    if (filter === 'all') return lvs;
    return lvs.filter(item => item.situation === filter || item.evaluation.status === filter);
  }

  searchLVS(contratoId, query) {
    const lvs = this.getLVS(contratoId);
    const q = query.toLowerCase();
    return lvs.filter(item =>
      item.code.includes(q) ||
      item.text.toLowerCase().includes(q) ||
      item.documents.some(d => d.nome.toLowerCase().includes(q))
    );
  }
}

const dataManager = new DataManager();
