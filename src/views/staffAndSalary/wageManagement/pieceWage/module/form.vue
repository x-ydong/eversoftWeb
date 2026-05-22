<template>
  <div class="layer_dialog" v-loading="formLoading">
    <div class="bind_head">
      <div class="head_option flex">
        <el-button size="mini" icon="el-icon-folder" :disabled="form.state !== 'SAVED' && form.state !== '' && form.state !== null
          " :loading="saveLoading" @click="save" v-permission="['admin', 'pieceWage:save']">保存</el-button>
        <el-button size="mini" icon="el-icon-search" :disabled="form.state !== 'SAVED'" :loading="reviewLoading"
          @click="review" v-permission="['admin', 'pieceWage:review']">审核</el-button>
        <el-button size="mini" icon="el-icon-search" :disabled="form.state !== 'REVIEWED'" :loading="unreviewLoading"
          @click="unreview" v-permission="['admin', 'pieceWage:review']">反审核</el-button>
        <div style="font-size:12px;">
          登记日期:
          <el-date-picker
            :disabled="form.state == 'REVIEWED'"
            v-model="form.signDate"
            type="datetime"
            size="mini"
            valueFormat='yyyy-MM-dd HH:mm:ss'
            placeholder="登记日期">
          </el-date-picker>
        </div>
        <div class="rightCode">
          <div>单号 :</div>
          <div class="value">{{ form.code }}</div>
        </div>
      </div>
    </div>
    <!-- 报工任务表 -->
    <div class="bind_table">
      <el-table ref="table1" size="mini" highlight-current-row @row-click="rowClick"
        @row-dblclick="salaryRecordDtoListDblclick" stripe :data="form.salaryRecordDtoList" style="width: 100%"
        height="100%" show-summary
        :summary-method="getSummaries">
        <el-table-column type="index" width="50"></el-table-column>
        <template v-for="(item, index) in tableColumn1">
          <el-table-column v-if="item.display" :key="index + item.field" :prop="item.field" :label="item.title"
            :width="item.width" align="center">
            <template slot-scope="scope">
              <span :key="item.field" v-if="item.field == 'archiveCodes' || item.field == 'dieCodes'">
                {{ scope.row[item.field] | stringList }}
              </span>
              <!-- 工单号输入框 -->
              <el-input v-else-if="item.field == 'workCode'" @change="workCodeChange($event, scope.row)"
                v-model="scope.row[item.field]" :readonly="form.state == 'REVIEWED'" placeholder="请输入" />
              <!-- 计划数量 -->
              <el-input oninput='value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [""])[0]'
                v-else-if="item.field == 'planNumber'" v-model="scope.row[item.field]"
                :readonly="form.state == 'REVIEWED'" placeholder="请输入" />
                <!-- 计件数量 -->
              <el-input v-else-if="item.field == 'priceNumberFx'" v-model="scope.row[item.field]" placeholder="请输入"
                :readonly="form.state == 'REVIEWED'" oninput='value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [""])[0]'
                @input="pieceNumberChange($event, scope.row)" />
              <!-- 折算计件数量 -->
              <el-input v-else-if="item.field == 'pieceNumber'" v-model="scope.row[item.field]" placeholder="请输入"
                :readonly="form.state == 'REVIEWED'" oninput='value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [""])[0]'
                @input="pieceNumberChange($event, scope.row)" />
              <!-- 合格数量 -->
              <el-input v-else-if="item.field == 'passNumber'" type="number" v-model.trim="scope.row[item.field]"
                :readonly="form.state == 'REVIEWED'" @input="passNumberChange($event,scope.row)" placeholder="请输入" />
                <!-- 计件单价 -->
              <el-input type="number" v-else-if="item.field == 'piecePrice'" v-model.trim="scope.row[item.field]" placeholder="请输入"
                :readonly="form.state == 'REVIEWED'"
                @input="piecePriceChange($event, scope.row)" />
              <!-- 小料面积 瓦楞面积 -->
              <el-input v-else-if="(item.field == 'materialArea'||item.field == 'corrugationArea') && scope.row.partId == null &&
                scope.row.id == null" v-model="scope.row[item.field]" placeholder="请输入"
                :readonly="form.state == 'REVIEWED'" oninput='value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [""])[0]'/>
              <el-input v-else-if="item.field !== 'processName' &&
                item.field !== 'projectCode' &&
                item.field !== 'pieceAmount' &&
                scope.row.partId == null &&
                scope.row.id == null
                " v-model="scope.row[item.field]" :readonly="form.state == 'REVIEWED'" placeholder="请输入" />
              <span v-else>{{ scope.row[item.field] }}</span>
            </template>
          </el-table-column>
        </template>
        <el-table-column />
        <el-table-column align="center" width="160" fixed="right">
          <template slot="header">
            <span>操作</span>
            <columnEditor :table-column="tableColumn1" table-type="ext" />
            <i v-if="form.state == 'SAVED' || form.state == '' || form.state == null
              " class="el-icon-circle-plus-outline option" @click="salaryRecordDtoListAdd"></i>
          </template>
          <template slot-scope="scope">
            <el-button :disabled="form.state == 'REVIEWED'" size="mini" type="text"
              @click="delSalaryRecordChange(scope.row,'平方')">
              平方
            </el-button>
            <el-button :disabled="form.state == 'REVIEWED'" size="mini" type="text"
              @click="delSalaryRecordChange(scope.row,'吨数')">
              吨数
            </el-button>
            <el-button :disabled="form.state == 'REVIEWED'" icon="el-icon-delete" size="mini" type="text"
              @click="delSalaryRecordDtoList(scope.$index)" />
            <el-button
              icon="el-icon-document-copy"
              size="mini"
              type="text"
              v-if="form.state !== 'REVIEWED'"
              @click="salaryRecordDtoListCopy(scope.row)"
            />
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- 报工人表格 -->
    <div class="bind_table">
      <el-table ref="table2" size="mini" v-loading="salaryUserDtoListLoading" stripe :data="currentRow.salaryUserDtoList"
        style="width: 100%" height="100%" @row-dblclick="salaryUserDtoListDblclick" show-summary
        :summary-method="getSummaries">
        <el-table-column type="index" width="50"></el-table-column>
        <template v-for="(item, index) in tableColumn2">
          <el-table-column v-if="item.display" :key="index + item.field" :prop="item.field" :label="item.title"
            :width="item.width" align="center">
            <template slot-scope="scope">
              <span v-if="item.field == 'employee' || item.field == 'staffName'">{{ scope.row[item.field] }}</span>
              <el-input :readonly="form.state == 'REVIEWED'" v-else-if="item.field == 'remark'"
                v-model="scope.row[item.field]" placeholder="请输入" />
              <el-input v-else :readonly="form.state == 'REVIEWED'" type="number" @input="inputChange($event, scope.row, item.field)" v-model.trim="scope.row[item.field]" placeholder="请输入" />
            </template>
          </el-table-column>
        </template>

        <el-table-column align="center" width="125" fixed="right">
          <template slot="header">
            <span>操作</span>
            <columnEditor :table-column="tableColumn2" table-type="ext" />
            <i v-if="form.state == 'SAVED' || form.state == '' || form.state == null
              " @click="salaryUserDtoListAdd" class="el-icon-circle-plus-outline option"></i>
          </template>
          <template slot-scope="scope">
            <el-button :disabled="form.state == 'REVIEWED'" icon="el-icon-delete" size="mini" type="text"
              @click="delSalaryUserDto(scope.$index)" />
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="footer">
      <div class="remark_info flex">
        <div class="remark_item flex_row">
          <div class="item_label">制单人:</div>
          <div class="item_val">{{ form.operator }}</div>
        </div>
        <div class="remark_item flex_row">
          <div class="item_label">制单时间:</div>
          <div class="item_val">{{ form.operationTime }}</div>
        </div>
        <div class="remark_item flex_row">
          <div class="item_label">审核人:</div>
          <div class="item_val">{{ form.reviewPeople }}</div>
        </div>
        <div class="remark_item flex_row">
          <div class="item_label">审核时间:</div>
          <div class="item_val">{{ form.reviewTime }}</div>
        </div>
      </div>
    </div>
    <payUserImport @payUserImportConfirm="payUserImportConfirm" :diaShow.sync="payUserImportShow" />
    <template v-if="pieceProjectShow">
      <pieceProject :pieceProjectShow.sync="pieceProjectShow" :workGroupOptions="workGroupOptions" :processId="processId" :processTypeId="processTypeId" importShow
        @pieceProjectConfirm="pieceProjectConfirm" />
    </template>
    <processSelector ref="prcstr" radio :machProcessList="[]" />
  </div>
</template>

<script>
import moment from "moment";
import processSelector from "@/components/processSelector";
import pieceProject from "./pieceProject";
import columnEditor from "@/components/ColumnEditor2";
import payUserImport from "@/components/payUserImport";
import pieceWage from "@/api/staffAndSalary/pieceWage.js";
/* 加法  乘法  除法 (乘除支持传入小数位数格式化) */
import { accAdd, accMul, accDevide,deal } from "@/utils/math.js";
import log from "loglevel";
export default {
  name: "LayerDialog",
  components: {
    columnEditor,
    payUserImport,
    pieceProject,
    processSelector,
  },
  props: {
    layerid: {
      // 自动注入的layerid
      type: String,
      default: "",
    },
    formData: {
      type: Object,
    },
    workGroupOptions: {
      type: Array,
      default: [],
    },
    //查看传过来的 单据id
    id: {
      type: String,
    },
  },
  data() {
    return {
      form: {
        id: null,
        signDate:null,
        gmtCreate: null,
        gmtModified: null,
        code: null,
        pieceNumber: null,
        state: "",
        createPeopleId: null,
        createPeople: null,
        createTime: null,
        reviewTime: null,
        reviewPeopleId: null,
        reviewPeople: null,
        pieceAmount: null,
        operationTime: null,
        machId: "",
        printMach: null,
        processId: "",
        processType: null,
        processName: null,
        processTypeId: "",
        operatorId: null,
        operator: null,
        startDate: null,
        endDate: null,
        salaryRecordDtoList: [],
        delIdList: []
      },
      //任务表格当前选中的
      currentRow: {
        salaryUserDtoList: [],
        nullFlag: true,
      },
      tableColumn1: [],
      tableColumn2: [],
      saveLoading: false,
      reviewLoading: false,
      unreviewLoading: false,
      //双击员工姓名导入显示
      payUserImportShow: false,
      //下部分表格加载loading
      salaryUserDtoListLoading: false,
      salaryUserDtoActiveIndex: null,
      //数量小数位数保留
      numberDecimal: localStorage.getItem("numberDecimal"),
      //单价小数位数保留
      priceDecimal: localStorage.getItem("priceDecimal"),
      //金额小数位数保留
      amountDecimal: localStorage.getItem("amountDecimal"),
      //导入计件项目显隐
      pieceProjectShow: false,
      ///单据加载动画
      formLoading: false,
      processId:null,
      processTypeId:null
    };
  },
  filters: {
    stringList(val) {
      if (val) {
        return val.join(",");
      } else {
        return "";
      }
    },
  },
  watch: {
    currentRow: {
      handler(val) {
        //代表删除了选中行 清除一下选中行样式
        if (val.nullFlag) {
          setTimeout(() => {
            this.$refs.table1.setCurrentRow();
          }, 200);
        }
        this.currentRow.salaryUserDtoList.forEach((item, index) => {
          this.$set(item, "index", index);
        });
      },
      deep: true,
    },
  },
  async created() {
    this.getTableColumnAll();
    /* 有id  代表是查看 */
    if (this.id) {
      this.getForm();
    } else {
      this.formLoading = true;
      this.form = JSON.parse(JSON.stringify(this.formData));
      this.form.signDate = moment().format('YYYY-MM-DD HH:mm:ss')
      this.formLoading = false;
    }
  },
  updated() {
    this.$nextTick(() => {
      this.$refs.table1.doLayout();
      this.$refs.table2.doLayout();
    });
  },
  methods: {
    //表格编辑列
    async getTableColumnAll() {
      const res1 = await pieceWage.getTableColumnTop();
      const res2 = await pieceWage.getTableColumnBottom();
      if (res1.success) {
        this.tableColumn1 = res1.data.content;
      }
      if (res2.success) {
        this.tableColumn2 = res2.data.content;
      }
    },
    //获取单据详情
    async getForm() {
      this.formLoading = true;
      const res = await pieceWage.getById(this.id || this.form.id);
      if (res.success) {
        this.form = res.data.content;
        this.currentRow = {
          salaryUserDtoList: [],
          //做个标记 代表当前没有选中行  赋值是为了页面不报错
          nullFlag: true,
        };
        this.formLoading = false;
      } else {
        this.formLoading = false;
      }
    },
    /* 单据操作                     !!!!!!!!!!!!!!*/
    //保存
    async save() {
      this.saveLoading = true;
      const res = await pieceWage.save(this.form);
      if (res.success) {
        this.saveLoading = false;
        this.form = res.data.content;
        this.currentRow = {
          salaryUserDtoList: [],
          //做个标记 代表当前没有选中行  赋值是为了页面不报错
          nullFlag: true,
        };
        this.$message({
          message: "保存成功",
          type: "success",
        });
        this.form.delIdList = []
      } else {
        this.saveLoading = false;
      }
    },
    //审核
    async review() {
      this.reviewLoading = true;
      const res = await pieceWage.review(this.form.id);
      if (res.success) {
        this.reviewLoading = false;
        this.getForm();
        this.$message({
          message: "审核成功",
          type: "success",
        });
      } else {
        this.reviewLoading = false;
      }
    },
    //反审核
    async unreview() {
      this.unreviewLoading = true;
      const res = await pieceWage.unreview(this.form.id);
      if (res.success) {
        this.unreviewLoading = false;
        this.getForm();
        this.$message({
          message: "反审核成功",
          type: "success",
        });
      } else {
        this.unreviewLoading = false;
      }
    },
    /* 上部表格处理代码              !!!!!!!!!!!!!!*/
    //平方吨数计算
    delSalaryRecordChange(row,type){
      if(type == '平方'){
        if(row.processName == '裱瓦' || row.processName == '手裱' || row.processName == '圆模'){
          row.pieceNumber = accMul(Number(row.corrugationArea),Number(row.pieceNumber),3)
        }else{
          row.pieceNumber = accMul(Number(row.materialArea),Number(row.pieceNumber),3)
        }
      }else{
        if(row.processName == '分切'){
          row.pieceNumber =accMul(accMul(accMul(accMul(Number(row.materialArea),Number(row.paperWeight)),0.000001),Number(row.openNumber)),Number(row.pieceNumber),3) 
        }else{
          row.pieceNumber = accMul(accMul(accMul(Number(row.materialArea),Number(row.paperWeight)),0.000001),Number(row.pieceNumber),3)
        }
        
      }
      this.pieceNumberChange(null,row)
    },
    //上部表格删除
    delSalaryRecordDtoList(index) {
      if (this.form.salaryRecordDtoList.length == 1) {
        return this.$message("最少保留一条");
      }
      this.form.salaryRecordDtoList = this.form.salaryRecordDtoList.filter(
        (item, idx) => {
          if(idx == index && item.id){
            this.form.delIdList.push(item.recordId)
          }
          return idx !== index;
        }
      );
      this.currentRow = {
        salaryUserDtoList: [],
        //做个标记 代表当前没有选中行  赋值是为了页面不报错
        nullFlag: true,
      };
    },
    //上部表格点击
    rowClick(value, column) {
      // 代表不是点击删除
      if (!column.fixed) {
        this.currentRow = value;
        if (
          this.currentRow.salaryUserDtoList.length == 0 &&
          (value.recordId || value.id)
        ) {
          this.getRecordPeople();
        }
        switch (column.label) {
          case value:
            break;

          default:
            break;
        }
      }
    },
    //上部表格双击
    salaryRecordDtoListDblclick(row, column) {
      if (this.form.state == "REVIEWED") {
        return;
      }
      //双击了计件项目
      if (column.property == "projectCode") {
        this.processTypeId = row.processTypeId
        this.processId = row.processId
        this.pieceProjectShow = true;
      }
      //双击工艺
      if (column.property == "processName") {
        this.$refs.prcstr.openProcessDialog();
        this.$refs.prcstr.getProcessTypeTree();
      }
    },
    // 计件项目选择回调
    pieceProjectConfirm(data) {
      const { code, id, price } = data[0];
      this.currentRow.projectId = id;
      this.currentRow.projectCode = code;
      this.currentRow.piecePrice = Number(price);
      this.currentRow.pieceAmount = accMul(
        Number(this.currentRow.pieceNumber),
        Number(this.currentRow.piecePrice),
        this.amountDecimal || null
      );
      if (this.currentRow.salaryUserDtoList) {
        this.pieceAmountChange()
      }
    },
    //工艺选择回调
    finishProcessSelect(data) {
      this.currentRow.processTypeId = data[0].processTypeId;
      this.currentRow.processId = data[0].processId;
      this.currentRow.processName = data[0].processName;
    },
    //上部表格选中行 获取下半部分表格数据
    async getRecordPeople() {
      this.salaryUserDtoListLoading = true;
      const res = await pieceWage.getRecordPeople(
        this.currentRow.id || null,
        this.currentRow.recordId || null
      );
      if (res.success) {
        //代表没有选中行的值 不赋值
        if (this.currentRow.nullFlag) {
          this.salaryUserDtoListLoading = false;
          return;
        }
        res.data.content.forEach((item, index) => {
          this.$set(item, "index", index);
        });
        this.currentRow.salaryUserDtoList = res.data.content;
        this.salaryUserDtoListLoading = false;
      } else {
        this.salaryUserDtoListLoading = false;
      }
    },
    //上部表格工单号输入 校验
    async workCodeChange(value, row) {
      const res = await pieceWage.workCodeVerify(row.workCode);
      if (res.success) {
        const { customerName, prodName, workId } = res.data.content;
        row.customerName = customerName;
        row.prodName = prodName;
        row.workId = workId;
      } else {
        row.workCode = null;
      }
    },
    
    //上部表格折算计件数量修改
    pieceNumberChange(value, row) {
      row.pieceAmount = accMul(
        Number(row.pieceNumber),
        Number(row.piecePrice),
        this.amountDecimal || null
      );
      if (this.currentRow.salaryUserDtoList) {
        this.pieceAmountChange()
      }
    },
    //合格数量修改
    passNumberChange(value,row){
      row.priceNumberFx = value
      // row.pieceNumber = value
      this.pieceNumberChange(null,row)
    },
    //计件单价改变
    piecePriceChange(value,row){
      if(deal(row.piecePrice) > this.priceDecimal){
        row.piecePrice = Number(row.piecePrice).toFixed(this.priceDecimal)
      }
      row.pieceAmount = accMul(
        Number(row.pieceNumber),
        Number(row.piecePrice),
        this.amountDecimal || null
      );
      this.pieceNumberChange(null,row)
    },
    //上部表格添加
    salaryRecordDtoListAdd() {
      this.form.salaryRecordDtoList.push({
        id: null,
        gmtCreate: null,
        gmtModified: null,
        workCode: "",
        recordId: "",
        customerName: "",
        prodName: null,
        processName: "",
        formeNumber: null,
        printNumber: null,
        openNumber: "",
        materialSpec: "",
        materialArea: "",
        corrugateds: null,
        corrugationOpenNumber: null,
        corrugationSize: null,
        corrugationArea: null,
        printMach: null,
        archiveCodes: [],
        dieCodes: [],
        planNumber: null,
        pieceNumber: null,
        passNumber: null,
        piecePrice: null,
        pieceAmount: null,
        salaryUserDtoList: [],
        projectId: null,
        projectCode: null,
        partId: null,
      });
    },
    //上部表格复制
    salaryRecordDtoListCopy(row){
      const newRow = JSON.parse(JSON.stringify(row))
      newRow.id = null
      newRow.salaryUserDtoList.forEach(item=>{
        item.id = null
      })
      this.form.salaryRecordDtoList.push(newRow)
    },
    /* 下部表格处理代码              !!!!!!!!!!!!!!*/
    // 下部表格合计行
    getSummaries(param) {
      const arr = [
        "wageCoefficient",
        "pieceNumber",
        "pieceAmount",
        "workTime",
        "timeAmount",
        "passNumber",
        "pieceNumber",
        "priceNumberFx"
      ];
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "合计";
          return;
        }
        const values = data.map((item) => Number(item[column.property]));
        if (arr.includes(column.property)) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
          
          if(column.property == 'timeAmount' || column.property == 'pieceAmount'){
            sums[index] = Number(sums[index]).toFixed(this.amountDecimal);
          }else{
            sums[index] = Number(sums[index]).toFixed(5)
          }
        } else {
          sums[index] = "";
        }
      });
      return sums;
    },
    //下部表格添加
    salaryUserDtoListAdd() {
      if (this.currentRow.nullFlag) {
        //代表当前没有选中行
        this.$message("当前未选中数据");
        return;
      } else {
        this.currentRow.salaryUserDtoList.push({
          id: null,
          index: this.currentRow.salaryUserDtoList.length,
          gmtCreate: null,
          gmtModified: null,
          staffNumber: "",
          staffName: "",
          staffId: null,
          employee: null,
          wageCoefficient: 0,
          pieceNumber: 0,
          pieceAmount: null,
          workTime: 0,
          timeUnitPrice: null,
          timeAmount: 0,
          remark: "",
        });
      }
    },
    //下部表格删除
    delSalaryUserDto(index) {
      if (this.currentRow.salaryUserDtoList.length == 1) {
        return this.$message("最少保留一条");
      }
      this.currentRow.salaryUserDtoList =
        this.currentRow.salaryUserDtoList.filter((item, idx) => {
          return idx !== index;
        });
    },
    //下部表格双击行
    salaryUserDtoListDblclick(row, column) {
      if (this.form.state == "REVIEWED") {
        return;
      }
      //双击了员工姓名
      if (column.label == "员工姓名") {
        this.salaryUserDtoActiveIndex = row.index;
        this.payUserImportShow = true;
      }
    },
    //下部表格选择员工回调
    payUserImportConfirm(data) {
      const {
        staffId,
        staffName,
        wageCoefficient,
        timeUnitPrice,
        archivesCode,
        employeeId
      } = data[0];
      this.currentRow.salaryUserDtoList[
        this.salaryUserDtoActiveIndex
      ].staffName = staffName;
      this.currentRow.salaryUserDtoList[
        this.salaryUserDtoActiveIndex
      ].employee = employeeId;
      this.currentRow.salaryUserDtoList[this.salaryUserDtoActiveIndex].staffId =
        staffId;
      this.currentRow.salaryUserDtoList[
        this.salaryUserDtoActiveIndex
      ].staffNumber = archivesCode;

      this.currentRow.salaryUserDtoList[
        this.salaryUserDtoActiveIndex
      ].wageCoefficient = wageCoefficient || 0;
      this.currentRow.salaryUserDtoList[
        this.salaryUserDtoActiveIndex
      ].timeUnitPrice = timeUnitPrice || 0;
      this.pieceAmountChange()
    },
    // 下部表格输入框值改变
    inputChange(value, row, field) {
      if(field == 'timeAmount' || field == 'pieceAmount'){
        if(deal(row[field]) > this.amountDecimal){
          row[field] = Number(row[field]).toFixed(this.amountDecimal)
        }
      }else{
        row[field] = Number(row[field]).toFixed(3)
      }
      if (field == "wageCoefficient") {
        this.pieceAmountChange()
      } else {
        // 计时金额计算  不涉及工资系数
        row.timeAmount = accMul(
          Number(row.workTime),
          Number(row.timeUnitPrice),
          this.amountDecimal || undefined
        );
      }
    },
    pieceAmountChange(){
      let num = 0
      this.currentRow.salaryUserDtoList.forEach(item=>{
        num = accAdd(num,Number(item.wageCoefficient))
      })
      this.currentRow.salaryUserDtoList.forEach(el=>{
        if(Number(el.wageCoefficient) && Number(el.wageCoefficient) > 0){
          el.pieceAmount = accMul(accDevide(this.currentRow.pieceAmount,num),Number(el.wageCoefficient),this.amountDecimal || undefined);
        }else{
          el.pieceAmount = 0;
        }
        el.pieceNumber =accMul(accDevide(this.currentRow.pieceNumber,num),Number(el.wageCoefficient),this.numberDecimal || undefined)
      })
    }
  },
};
</script>

<style lang="scss" scoped>
.layer_dialog {
  width: 100%;

  .bind_head {
    padding: 2px 0;
    margin: 0 2px;
    border-radius: 4px;
    background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
      linear-gradient(#d7e4fb, #d7e4fb);

    .head_info {
      background: #fff;
      color: #888;
      border-radius: 4px;
      border: solid 1px #b6b6b6;
      margin: 0 5px;
      font-size: 12px;
      height: 20px;

      .flex_item {
        display: flex;

        .head_info_item {
          .head_info_btn {
            margin-right: 15px;
            line-height: 0;
          }

          .info_label {
            line-height: 20px;
            padding: 0 5px;
          }

          .info_val {
            width: 100px;
            line-height: 20px;
            padding: 0 5px;
            color: #000;
          }
        }
      }
    }

    .head_option {
      font-size: 14px;
      width: 100%;

      .option_btn {
        color: #666;
        border-color: none;
        background-color: transparent;

        &:hover {
          color: #1890ff;
        }
      }
    }
  }

  .bind_table {
    padding: 2px 0;
    margin: 0 2px;
    height: calc(50% - 33px);

    ::v-deep .comp {
      display: inline;
    }

    ::v-deep .el-table__fixed-right-patch {
      width: 7px !important;
      background-color: #999da5;
      border-bottom-color: #999da5;
      top: 0 !important;
    }
  }

  .footer {
    padding: 2px 0;
    margin: 0 2px;
    border-radius: 4px;
    background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
      linear-gradient(#d7e4fb, #d7e4fb);

    .remark {
      margin: 2px;
      height: 28px;

      .remark_label {
        padding-left: 5px;
        width: 50px;
        height: 28px;
        line-height: 28px;
        color: #666;
        font-size: 14px;
      }
    }

    .remark_info {
      justify-content: flex-end;
      padding: 5px;

      .remark_item {
        .item_label {
          font-size: 12px;
          color: #666;
        }

        .item_val {
          margin-left: 10px;
          font-size: 12px;
          width: 120px;
        }
      }
    }
  }
}
</style>

<style rel="stylesheet/scss" lang="scss">
.head_option {
  align-items: center;

  .el-button--mini {
    border: none;
    background: none;
  }

  .rightCode {
    position: absolute;
    right: 15px;
    display: flex;
    align-items: center;
    font-weight: 700;

    .value {
      margin-left: 5px;
      min-width: 100px;
    }
  }
}

// 无边框背景输入/下拉
#none_bg_bor_sel {
  .el-input--mini .el-input__inner {
    height: 18px;
    line-height: 18px;
    border: none !important;
    background: none !important;
    padding: 0 5px;
  }

  .el-input__suffix {
    top: 1px;
  }

  .el-input--mini .el-input__icon {
    line-height: 20px;
  }

  .el-select .el-input .el-select__caret {
    font-size: 12px;
  }
}

// 复写表格
.bind_table {
  .option {
    color: #fff;
    font-size: 18px;
    transform: translateY(2px);
    margin-right: 5px;
    &:hover {
      color: turquoise;
    }

    &:active {
      color: dodgerblue;
    }
  }

  tbody {
    background-color: #ececec;
    tr.current-row>td.el-table__cell{
      background-color:#afcfec !important;
    }
  }
  .el-table__body-wrapper {
    border-radius: 4px;
    background: #fafafa;
  }
  .el-table__body-wrapper::-webkit-scrollbar {
    height: 10px !important;
  }
  .el-table__body-wrapper::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.3);//滚动条颜色
  }

  .el-table {
    background-color: transparent;
    .el-table__fixed-right {
      right: 7px !important;
    }
    .el-table__fixed::before, .el-table__fixed-right::before{
      height: 0 !important;
    }
    .el-table__footer-wrapper td{
      font-size: 14px !important;
      font-weight: 600;
    }
  }

  .el-table th.is-leaf,
  .el-table td {
    border-bottom: none;
  }

  .el-table::before,
  .el-table--group::after,
  .el-table--border::after {
    content: "";
    position: absolute;
    background-color: transparent;
    z-index: 1;
  }

  .el-table tr {
    height: 21px;
    line-height: 21px;
    background-color: transparent;
  }

  .el-table th {
    background-color: #999da5;
    color: #fff;
  }

  .el-table th>.cell {
    min-height: 24px;
    border-radius: 2px;
    border: solid 1px rgba(0, 0, 0, 0.15);
  }
  
  .el-table--mini th,
  .el-table--mini td {
    padding: 0;
  }

  .el-table-column--selection .cell {
    padding-left: 10px;
    padding-right: 10px;
  }

  .el-table__row--striped {
    background: #ececec;
  }

  .el-checkbox__inner {
    width: 12px;
    height: 12px;
  }

  // 没有数据时显示文字颜色
  .el-table__empty-text {
    color: #888;
  }

  .el-table .cell {
    line-height: 21px;
    // 表头文字过长省略
    word-break: keep-all;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    .el-input .el-input__inner {
      height: 24px;
      line-height: 24px;
      font-size: 12px;
    }
  }
}

.layer_dialog {
  .el-popper {
    z-index: 100001 !important;
  }
}
</style>
