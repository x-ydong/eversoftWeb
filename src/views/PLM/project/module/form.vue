<template>
  <el-dialog
    class="plmDio"
    append-to-body
    :close-on-click-modal="false"
    :before-close="crud.cancelCU"
    :visible="crud.status.cu > 0"
    :title="crud.status.title"
    top="8vh"
    width="1025px"
  >
    <!-- 单据上半部分 -->
    <el-form
      ref="form"
      class="form"
      :inline="true"
      :model="form"
      :rules="rules"
      size="small"
      label-width="100px"
    >
      <el-form-item label="项目编号" prop="codename">
        <el-input v-model="form.code" readonly style="width: 200px" />
      </el-form-item>
      <el-form-item label="项目类型" prop="business">
        <el-select
          v-model="form.business"
          clearable
          filterable
          :disabled="form.state !== 'SAVED' && form.state !== ''"
          class="filter-item"
        >
          <el-option v-for="item in businessOption" :key="item.code" :label="item.msg" :value="item.code" />
        </el-select>
      </el-form-item>
      <el-form-item label="客户名称" prop="customerId">
        <el-select
          v-model="form.customerId"
          style="width: 200px"
          clearable
          filterable
          class="filter-item"
          :disabled="
            form.state !== 'SAVED' && form.state !== ''
          "
        >
          <el-option
            v-for="item in customers"
            :key="item.key"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="成品名称" prop="prodName">
        <el-input
          v-model="form.prodName"
          :disabled="
            form.state !== 'SAVED' && form.state !== ''
          "
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="成品尺寸" prop="prodSize">
        <el-input
          v-model="form.prodSize"
          :disabled="
            form.state !== 'SAVED' && form.state !== ''
          "
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="成品数量" prop="prodNum">
        <el-input
          v-model="form.prodNum"
          :disabled="
            form.state !== 'SAVED' && form.state !== ''
          "
          style="width: 200px"
          oninput="value=value.replace(/[^\d]/g,'')"
        />
      </el-form-item>
      <el-form-item label="成型工艺" prop="formNameString">
        <el-input
          v-model="form.formNameString"
          :disabled="
            form.state !== 'SAVED' && form.state !== ''
          "
          readonly
          placeholder="请选择成型工艺"
          style="width: 825px"
          @click.native="showProcess('FORMING')"
        />
      </el-form-item>
      <el-form-item
        class="remark"
        label="项目摘要"
        prop="remark"
        style="marginbottom: 0"
      >
        <el-input
          v-model="form.remark"
          :disabled="
            form.state !== 'SAVED' && form.state !== ''
          "
          style="width: 825px"
          type="textarea"
          size="mini"
        />
      </el-form-item>
      <el-form-item
        class="remark"
        label="测试备注"
        prop="remark"
        style="marginbottom: 0"
      >
        <el-input
          v-model="form.testRemark"
          :disabled="
            form.state !== 'SAVED' && form.state !== ''
          "
          style="width: 825px"
          type="textarea"
          size="mini"
        />
      </el-form-item>
    </el-form>
    <!-- 下半部分部件 -->
    <div class="tab-box">
      <div class="addBut">
        <el-button
          size="mini"
          :disabled="form.state === 'SUBMITTED'||form.state==='FINISHED'||form.state==='REVIEWED'"
          type="success"
          @click="addPart"
        >
          添加
        </el-button>
        <el-button
          size="mini"
          type="primary"
          :disabled="form.state === 'SUBMITTED'||form.state==='FINISHED'||form.state==='REVIEWED'"
          @click="copyPart"
        >
          复制
        </el-button>
        <el-button
          size="mini"
          type="danger"
          :disabled="form.state === 'SUBMITTED'||form.state==='FINISHED'||form.state==='REVIEWED'"
          @click="handleTabsEdit"
        >
          删除
        </el-button>
        <!-- 上传按钮 -->
        <el-tooltip
          :disabled="!tooltipDisabled"
          class="item"
          effect="dark"
          content="上传"
          placement="top"
        >
          <el-button
            type="primary"
            size="mini"
            class="tab_btn btn_copy"
            :disabled="form.state !== 'SAVED'"
            @click="tailFormFlag = true"
          ><i
            class="el-icon-upload"
          /></el-button>
        </el-tooltip>
      </div>
      <el-tabs v-model="activeName" type="card">
        <el-tab-pane
          v-for="(item, index) in form.projectPartDtos"
          :key="index"
          :label="item.name"
          :name="String(index)"
        >
          <el-form
            :ref="`partForm${index}`"
            class="partform"
            :inline="true"
            :model="item"
            label-width="120px"
          >
            <el-form-item label="部件名称" prop="name">
              <el-input
                :ref="item.name"
                v-model="item.name"
                style="width: 200px"
                placeholder="请输入部件"
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
              />
            </el-form-item>
            <el-form-item
              v-show="form.business !== '1'"
              label="页数"
              prop="page"
            >
              <el-input
                v-model="item.page"
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
                oninput="value=value.replace(/[^\d]/g,'')"
                style="width: 200px"
                placeholder="请输入页数"
              />
            </el-form-item>
            <el-form-item label="印面" prop="printFace">
              <el-select
                v-model="item.printFace"
                style="width: 200px"
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
              >
                <el-option label="单面" :value="0" />
                <el-option label="双面" :value="1" />
              </el-select>
            </el-form-item>
            <el-form-item label="印色" prop="frontC">
              <el-select
                v-model="item.frontC"
                multiple
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
                style="width: 200px"
              >
                <el-option
                  v-for="ele in colorArr"
                  :key="ele.key"
                  :label="ele.name"
                  :value="ele.id"
                />
              </el-select>
              <!-- 双面显示 -->
              <el-select
                v-show="item.printFace == '1'"
                v-model="item.backC"
                style="width: 200px"
                multiple
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
              >
                <el-option
                  v-for="ele in colorArr"
                  :key="ele.key"
                  :label="ele.name"
                  :value="ele.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item
              label="印前自动化方案"
              prop="prepressAutoId"
            >
              <el-select
                v-model="item.prepressAutoId"
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
                style="width: 200px"
              >
                <el-option
                  v-for="ele in prepressConfig"
                  :key="ele.id"
                  :label="ele.name"
                  :value="ele.id"
                />
              </el-select>
              <el-button icon="el-icon-search" size="mini" @click="lookConfigDetails(item)" />
            </el-form-item>
            <el-form-item label="用纸名称" prop="paper">
              <el-input
                v-model="item.paper"
                style="width: 802px"
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
                placeholder="请输入用纸名称"
              />
            </el-form-item>
            <el-form-item label="后道工艺" prop="printafterNameStr">
              <el-input
                v-model="item.printafterNameStr"
                style="width: 802px"
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
                readonly
                placeholder="请选择后道工艺"
                @click.native="showProcess('POSTPRINT', item)"
              />
            </el-form-item>
            <el-form-item
              class="remark"
              label="设计备注"
              prop="remark"
              style="marginbottom: 0"
            >
              <el-input
                v-model="item.designRemark"
                style="width: 802px"
                type="textarea"
                size="mini"
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
              />
            </el-form-item>
            <el-form-item
              class="remark"
              label="拼版备注"
              prop="remark"
              style="marginbottom: 0"
            >
              <el-input
                v-model="item.plateRemark"
                style="width: 802px"
                type="textarea"
                size="mini"
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
              />
            </el-form-item>
            <el-form-item
              class="remark"
              label="打样备注"
              prop="remark"
              style="marginbottom: 0"
            >
              <el-input
                v-model="item.proofingRemark"
                style="width: 802px"
                type="textarea"
                size="mini"
                :disabled="
                  form.state !== 'SAVED' && form.state !== ''
                "
              />
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
    <!-- 项目单据底部按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button
        v-permission="['admin','project:save']"
        type="success"
        :disabled="form.state !== '' && form.state !== 'SAVED'"
        @click="save"
      >
        保存
      </el-button>
      <el-button
        v-permission="['admin','project:review']"
        type="primary"
        :disabled="form.state !== 'SAVED' && form.state !== 'REVIEWED'"
        @click="review(form.state)"
      >
        {{ form.state === "SAVED" ? "审核" : "反审核" }}
      </el-button>
      <el-button
        v-permission="['admin','project:submit']"
        type="primary"
        :disabled="form.state !== 'REVIEWED'"
        @click="submit"
      >
        提交
      </el-button>
    </div>
    <processSelector ref="prcstr" :mach-process-list="currentProcess" />
    <uploadFrom :receipts="form" :tail-form-flag.sync="tailFormFlag" />
    <readOnlyForm ref="readOnlyForm" />
  </el-dialog>
</template>

<script>
import { add, getAudit, getUnAudit, getSubmit, getBusinessOption } from '@/api/plm/project.js'
import { form } from '@crud/crud'
import uploadFrom from './uploadFrom.vue'
import processSelector from '@/components/processSelector'
import { mapState } from 'vuex'
import readOnlyForm from '../../../product/prepressConfig/module/readOnlyForm.vue'
import desApi from '@/api/plm/des.js'
const defaultForm = {
  progressDesc: '',
  code: '',
  customerName: '',
  prodName: '',
  prodSize: '',
  prodNum: '',
  id: '',
  projectPartDtos: [],
  formNameString: '',
  printafterNameStr: '',
  business: '',
  state: '',
  printafterList: [],
  formingList: [],
  customerId: '',
  remark: ''
}
export default {
  mixins: [form(defaultForm)],
  props: {
    customers: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      rules: {
        customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
        name: [{ required: true, message: '请输入成品名称', trigger: 'blur' }],
        code: [{ required: true, message: '请输入项目单号', trigger: 'blur' }],
        business: [{ required: true, message: '请选择项目类型', trigger: 'change' }],
        prodName: [{ required: true, message: '请输入成品名称', trigger: 'blur' }],
        prodSize: [{ required: true, message: '请输入成品尺寸', trigger: 'blur' }],
        prodNum: [{ required: true, message: '请输入成品数量', trigger: 'blur' }],
        formNameString: [{ required: true, message: '请选择成型工艺', trigger: 'change' }]
      },
      activeName: null,
      currentProcess: [],
      groupType: '',
      // 印色
      colorArr: [],
      tailFormFlag: false,
      // 印前自动化下拉框
      prepressConfig: [],
      businessOption: []
    }
  },
  components: {
    processSelector,
    uploadFrom,
    readOnlyForm
  },
  watch: {},
  computed: {
    ...mapState({
      tooltipDisabled: state => state.settings.showTip
    })
  },
  created() {
    this.getPrepressConfig()
    this.getBusinessOption()
  },
  methods: {
    /* 打开客户选择下拉框事件 */
    queryCus(e) {
      if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ['id,desc']
        }
        this.$parent.getCustomer(params)
      }
    },
    /* 删除部件 */
    handleTabsEdit() {
      if (this.form.projectPartDtos.length == 1) {
        this.$message({
          message: "最少保留一个部件",
          type: "warning",
        });
        return;
      }
      this.form.projectPartDtos.splice(this.activeName, 1);
      this.activeName = String(this.form.projectPartDtos.length - 1)
    },
    /* 添加部件 */
    addPart() {
      this.form.projectPartDtos.push({
        name: `部件${this.form.projectPartDtos.length + 1}`,
        page: "",
        printafterNameList: [],
        printafterList: [],
        id: null,
        paperObj: {},
        paperWeight: null,
        paperId: null,
        paperWeight: null,
        printFace: null,
        printFaceDesc: "",
        printafterNameStr: "",
        backC: [],
        frontC: [],
        prepressAutoId: "",
        workProcess: [],
      });
      this.activeName = String(this.form.projectPartDtos.length - 1)
    },
    /* 复制部件 */
    copyPart() {
      if (this.form.projectPartDtos.length <= 0) return;
      const obj = JSON.parse(JSON.stringify(this.form.projectPartDtos[this.activeName]));
      obj.id = "";
      this.form.projectPartDtos.push(obj);
      this.activeName = String(this.form.projectPartDtos.length - 1)
    },
   /* 保存项目单据 */
   save() {
      if (this.form.projectPartDtos.length < 1) {
        this.$message({
          message: "请添加部件",
          type: "warning",
        });
        return;
      }
      const arr = this.form.projectPartDtos.map((item,index)=>{
        return this.$refs[`partForm${index}`][0]
      })
      const rulesAll = [this.$refs.form,...arr]
      const _this = this
      Promise.all(rulesAll.map(_this.getFormPromise)).then(async res=>{
        const validateResult = res.every(item => !!item);
        if(validateResult){
          this.saveLoading = true;
          const obj = JSON.parse(JSON.stringify(this.form));
          delete obj.stateDesc;
          delete obj.printafterNameList;
          obj.formingNameList = obj.formNameString.split("→");
          const res = await add(obj);
          if (res.success) {
            this.saveLoading = false;
            res.data.content.projectPartDtos.forEach((item) => {
              item.printafterNameStr = item.printafterNameList.join("→");
              // 回显每个部件的纸张类型
              const obj = {
                label: item.paperWeight + 'g' + item.paper,
                paperId: item.paperId,
                paperWeight: item.paperWeight
              }
              this.$set(item, 'paperObj', obj)
            });
            this.form.formNameString =
              res.data.content.formingNameList.join("→");
            Object.assign(this.form, res.data.content);
            this.$message.success("保存成功！");
            this.crud.refresh();
          } else {
            this.saveLoading = false;
          }
        }else{
          this.$message({
            message: "请填写必填项",
            type: "warning",
          });
          return;
        }
      })
    },
    getFormPromise(form) {
      return new Promise(resolve => {
        form.validate(res => {
          resolve(res);
        })
      })
    },
    /* 审核和反审核项目单据 */
    async review(state) {
      if (state === 'SAVED') {
        const res = await getAudit(this.form.id)
        if (res.success) {
          this.form.state = res.data.content
          this.$message.success('审核成功！')
          this.crud.refresh()
        }
      } else if (state === 'REVIEWED') {
        const res = await getUnAudit(this.form.id)
        if (res.success) {
          this.form.state = res.data.content
          this.$message.success('反审核成功！')
          this.crud.refresh()
        }
      }
    },
    /* 提交项目单据 */
    async submit() {
      const res = await getSubmit(this.form.id)
      if (res.success) {
        this.form.state = res.data.content
        this.$message({
          message: '提交成功！',
          type: 'success'
        })
        this.crud.cancelCU()
        this.crud.refresh()
      }
    },
    /* 点击弹出工艺选择 */
    showProcess(type, item) {
      if (this.form.state !== 'SAVED' && this.form.state !== '') {
        return
      }
      const arr = []
      if (type === 'FORMING') {
        const nameArr = this.form.formNameString.split('→')
        this.form.formingList.forEach((item, index) => {
          arr.push({
            processId: item,
            processName: nameArr[index]
          })
        })
      } else if (type === 'POSTPRINT') {
        item.printafterList.forEach((it, index) => {
          arr.push({
            processId: it,
            processName: item.printafterNameList[index]
          })
        })
      }
      this.currentProcess = arr
      this.groupType = type
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog()
        this.$refs.prcstr.getTypeByGroup(this.groupType)
        this.$forceUpdate()
      })
    },
    /* 工艺赋值 */
    finishProcessSelect(arr) {
      console.log(arr, '选择后父组件')
      if (this.groupType === 'FORMING') {
        this.form.formingList = arr.map(item => item.processId)
        this.form.formNameString = arr.map(item => item.processName)
        this.form.formNameString = this.form.formNameString.join('→')
      } else {
        const obj = this.form.projectPartDtos[this.activeName]
        obj.printafterList = arr.map(item => item.processId)
        obj.printafterNameList = arr.map(item => item.processName)
        obj.printafterNameStr = obj.printafterNameList.join('→')
      }
    },
    // 印前自动化下拉
    async getPrepressConfig() {
      const res = await desApi.getPrepressConfig()
      if (res.success) {
        this.prepressConfig = res.data.content
      }
    },
    // 查看印前自动化配置详情
    lookConfigDetails(item) {
      if (item.prepressAutoId) {
        this.$refs.readOnlyForm.getDetails(item.prepressAutoId)
      } else {
        this.$message({
          message: '请先选择印前自动化方案',
          type: 'warning'
        })
      }
    },
    // 项目类型下拉框
    async getBusinessOption(){
      const res = await getBusinessOption()
      if(res.success){
        this.businessOption = res.data.content
      }
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
::v-deep .el-dialog__header {
  background-color: #f9fafb;
}
::v-deep .el-dialog__body {
  background-color: #f9fafb;
}
::v-deep .el-dialog__footer {
  background-color: #f9fafb;
}

.plmDio {
  ::v-deep .el-dialog {
    max-height: 80vh;
    overflow: auto;
  }
}

.form,
.partform {
  border: 1px solid #ccc;
  padding: 10px;
  border-radius: 5px;
}
.partform {
  position: relative;
  margin-top: 15px;
}

.tab-box {
  position: relative;
  margin-top: 20px;
  .el-tabs {
    ::v-deep .el-tabs__header {
      padding-right: 275px;
    }
  }
  .addBut {
    position: absolute;
    right: 10px;
    top: 5px;
    z-index: 10;
  }
}
.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: center;
}
.remark {
  ::v-deep .el-form-item__content {
    width: 50%;
  }
}
</style>
