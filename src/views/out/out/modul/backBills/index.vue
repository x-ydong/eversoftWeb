<template>
  <!-- 回单列表 -->
  <div class="app-container">
    <div class="filter-item title">外协回单列表</div>
    <div class="dynamicForm">
      <!-- 顶部搜索栏 -->
      <AdvancedForm
        ref="searchForm"
        form-name="'searchForm'"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        :fun-type="funType"
        @doSearch="doSearch"
        @doReset="doReset"
        @layout_refresh="hanleLayoutData"
      />
      <!-- table -->
      <AdvancedForm
        v-loading="loading"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        fun-type="search"
        :status-show-btn="false"
        :showSelect="true"
        :footer-show="true"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @select="checkChange"
        @select-all="selectionRowAll"
        @cell_change="handleTableChange"
        @row_change="handleTableRowChange"
      >
        <template slot="footer">
          <div class="foote">
            <div class="operationBut">
              <el-select
                v-model="consignee"
                clearable
                placeholder="收货人"
                class="filter-item"
                style="width: 6rem;margin-right:20px"
              >
                <el-option
                  v-for="item in options.people"
                  :key="item.id"
                  :label="item.username"
                  :value="item.id"
                  @visible-change="$forceUpdate()"
                />
              </el-select>
              <el-date-picker
                v-model="timeCargo"
                format="yyyy-MM-dd HH:mm:ss"
                value-format="yyyy-MM-dd HH:mm:ss"
                type="datetime"
                placeholder="收货时间"
                style="width: 6rem;margin-right:55px"
              />
              <!-- :disabled="thisstate === 'FINISHED'" -->
              <el-button
                v-permission="['admin', 'out:receive']"
                type="primary"
                size="mini"
                style="margin-right:47px"
                @click="submit"
              >
                确定
              </el-button>
            </div>
          </div>
        </template>
      </AdvancedForm>
    </div>

    <!-- 回单记录 -->
    <el-dialog
      v-if="showRecord"
      class="record-dialog"
      append-to-body
      :visible.sync="showRecord"
      width="70%"
    >
      <record :back-bill-id="id" @refresh="crud.refresh()" />
    </el-dialog>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData } from '@/api/data'
import AdvancedForm from "@/components/AdvancedForm";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
import { getFactId } from "@/utils/auth";
import eHeader from "./header";
import crudOperation from "@crud/CRUD.operation";
import CRUD, { presenter, header, crud } from "@crud/crud";
import pagination from "@crud/Pagination";
import record from "./record";
import columnEditor from "@/components/ColumnEditor";
import {
  getOutPeoples,
  submitSaveReceive,
  receiptTableColumn
} from "@/api/out/out/index.js";
import { parseTime } from "@/utils/index";
import { accMul, accAdd, accDevide, accDiv } from "@/utils/math.js";
import moment from "moment";
export default {
  name: "BackBills",
  components: {
    eHeader,
    crudOperation,
    pagination,
    record,
    columnEditor,
    AdvancedForm
  },
  mixins: [presenter(), header(), crud()],
  props: {
    outId: {
      type: String,
      required: true
    },
    thisstate: {
      type: String,
      required: true
    }
  },
  cruds() {
    const outId = this.propsData.outId;
    return CRUD({
      title: "回单记录",
      url: "mes/out/receiveList",
      crudMethod: {},
      params: {
        outId
      }
    });
  },
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/mes/out/receiveList',
      title: '回单记录',
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 150,
        visible: true,
        buttonData: [
          {
            type: "success",
            icon: "",
            handleType: "record",
            text: "记录",
          },
        ],
      },
      configurationArr: [],
      buttonData: [],
      pager: {
        current: 1,
        size: 10,
      },
      loading: true,
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      funType: "search",
      multipleSelection: [],
      formData: {},
      // 显示回单记录
      showRecord: false,
      // 权限
      permission: {
        add: ["admin"],
        edit: ["admin"],
        del: ["admin"]
      },
      id: "",
      options: {
        people: []
      },
      outDetailList: [],
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      /* 表格选中列表 */
      tableCheckList: [],
      /* shift按下判断 */
      shiftFlag: false,
      originIndex: null, // shift全选起点
      endIndex: null,
      /* 收货人 */
      consignee: null,
      timeCargo: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
      receiptColumn: [],
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    }
  },
  created() {
    this.getReceiptTableColumn();
  },
  mounted() {
    this.getOutPeoples();
    /* 监听shift按下松开 */
    window.addEventListener("keydown", code => {
      // 这个是获取键盘按住事件
      if (code.key === "Shift" && code.shiftKey) {
        this.shiftFlag = true;
      }
    });
    window.addEventListener("keyup", code => {
      if (code.key === "Shift" && !code.shiftKey) {
        this.shiftFlag = false;
      }
    });
    this.hanleLayoutData();
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = this.$refs["searchForm"].returnFormData();
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.$refs["searchForm"].copyFromData();
      this.formData = this.$refs["searchForm"].returnFormData();
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    // 获取表格数据
    async getTableData(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.formData);
      params.sort = ['id,desc'];
      params.outId = this.outId;
      params = this.removeEmptyValues(params);
      const res = await initData(this.url, params);
      this.switchId = []
      this.loading = false;
      if (res.success) {
        this.tableData = res.data;
      }
    },
    // 处理空数据
    removeEmptyValues(obj) {
      return Object.entries(obj).reduce((acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1883");
      const mockData2 = findConfig("1884");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      data2.layoutDetailsDtos.push(this.emptyColumn);
      data2.layoutDetailsDtos.push(this.tableOperate);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.doSearch();
      getSelectData(data1.layoutDetailsDtos);
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case 'record':
          this.toggleRecord(row);
          break;
        default:
          break;
      }
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) {},
    /* 表头check选中事件 */
    checkChange(data, index) {
      this.tableCheckList = data;
      if (this.shiftFlag) {
        if (data.length === 2) {
          data[0].index < data[1].index
            ? ((this.originIndex = data[0].index),
              (this.endIndex = data[1].index))
            : ((this.originIndex = data[1].index),
              (this.endIndex = data[0].index));
          for (let i = this.originIndex + 1; i < this.endIndex; i++) {
            this.tableCheckList.push(this.crud.data[i]);
            this.$refs.table.toggleRowSelection(this.crud.data[i], true);
          }
        }
      }
    },
    selectionRowAll(data) {
      this.tableCheckList = data;
    },
    // 切换回单记录
    toggleRecord(row) {
      this.id = row.id;
      this.showRecord = true;
    },
    // 获取所有收获员
    async getOutPeoples() {
      const res = await getOutPeoples();
      if (res.success) {
        const id = sessionStorage.getItem("factoryId");
        res.data.content.some(item => {
          if (item.id === id) {
            this.consignee = item.id;
            return true;
          }
        });
        if (this.consignee === null || this.consignee === "") {
          this.consignee = res.data.content[0].id;
        }
        this.options.people = res.data.content;
      }
    },
    /* shift多选添加顺序会乱 排序 */
    sortArr(data) {
      data.sort((a, b) => {
        return a.index - b.index;
      });
    },
    // 确定
    async submit() {
      this.sortArr(this.tableCheckList);
      try {
        // 检验收货人和时间
        this.validPeople(this.consignee);
        this.validDate(this.timeCargo);
        this.tableCheckList.map((item, index) => {
          // 校验
          this.validThisReceive(item, index);
          // this.validPrice(item);
          // this.validAmount(item);
          item.reqTime = parseTime(item.reqTime);
        });
        const data = {
          reqTime: this.timeCargo,
          receivePeople: this.consignee,
          outDetailDtoList: this.tableCheckList
        };
        if (this.tableCheckList.length === 0) {
          this.$message.warning("请勾选");
          return;
        }
        const res = await submitSaveReceive(data);
        if (res.success) {
          this.$message.success("保存成功！");
          /* this.timeCargo = null
          this.consignee = null */
          this.tableCheckList = [];
          // this.crud.refresh();
          this.doSearch();
          this.$parent.$parent.crud.refresh();
        }
      } catch (err) {
        this.$message({
          message: err.message,
          type: "warning"
        }); // 接住抛出的自定义错误
      }
    },
    // 刷新之后
    [CRUD.HOOK.afterRefresh]() {
      this.crud.data.forEach((item, index) => {
        let outNumber = JSON.parse(JSON.stringify(item.number))
        this.$set(item, "index", index);
        this.$set(item, "outNumber", outNumber);
        // 已收数=已收数-已损耗
        item.receivedNumber = Number(item.receivedNumber) - Number(item.loss);
        item.number = item.outNumber - item.lossNumber;
        // 本次回收 = 实际应收 - 已收数
        item.thisReceivedNumber = Number(item.number) - Number(item.receivedNumber);
        item.lossNumber = (Number(item.lossNumber) - Number(item.loss)) > 0 ? Number(item.lossNumber) - Number(item.loss) : 0;
        item.reqTime = new Date();
        // item.number=item.number?item.number.toFixed(this.numberDecimal):(0).toFixed(this.numberDecimal)
        item.amount = item.amount
          ? item.amount.toFixed(this.amountDecimal)
          : (0).toFixed(this.amountDecimal);
        item.price = item.price
          ? item.price.toFixed(this.priceDecimal)
          : (0).toFixed(this.priceDecimal);
        if (Number(item.price) > 0) {
          item.readonly = true;
        } else {
          item.readonly = false;
        }
      });
    },
    // 处理金额
    handleAmount({ row }, e, field) {
      console.log(333333333333);
      console.log(row, e, field);
      if (Number(row.price)) {
        row.price = Number(row.price);
        row.price = accMul(row.price, 1, this.priceDecimal);
      } else {
        row.price = 0;
        row.price = accMul(row.price, 1, this.priceDecimal);
      }
      if (Number(row.thisReceivedNumber)) {
        row.thisReceivedNumber = Number(row.thisReceivedNumber);
        row.thisReceivedNumber = accMul(
          row.thisReceivedNumber,
          1,
          this.numberDecimal
        );
      }

      if (field === "amount") {
        row.price = accDevide(row.amount,row.thisReceivedNumber,this.priceDecimal)
      } else {
        if (row.price * row.thisReceivedNumber) {
          row.amount = accMul(
            row.price,
            row.thisReceivedNumber,
            this.amountDecimal
          );
        } else {
          row.amount = 0;
        }
      }
    },
    // 收货人
    validPeople(people) {
      if (!people) {
        throw new Error(`收货人不能为空`);
      } else {
        return true;
      }
    },
    // 收货时间
    validDate(time) {
      if (!time) {
        throw new Error(`收货时间不能为空`);
      } else {
        return true;
      }
    },
    // 单价
    // validPrice(row) {
    //   if (!row.price) {
    //     throw new Error(`第${row.index + 1}行单价为空`);
    //   } else {
    //     return true;
    //   }
    // },
    // // 校验金额
    // validAmount(row) {
    //   if (!row.amount) {
    //     throw new Error(`第${row.index + 1}行金额为空`);
    //   } else {
    //     return true;
    //   }
    // },
    // 本次回收
    validThisReceive(row, index) {
      const priceReg = /(^[1-9]\d*(\.\d{1,9})?$)|(^0(\.\d{1,9})?$)/;
      if (!row.thisReceivedNumber) {
        throw new Error(`第${index + 1}行回收数量为空`);
      } else if (!priceReg.test(row.thisReceivedNumber)) {
        throw new Error(`第${index + 1}行回收数量格式错误`);
      } else {
        return true;
      }
    },
    /* 获取外协回单列配置 */
    async getReceiptTableColumn() {
      const res = await receiptTableColumn();
      if (res.success) {
        this.receiptColumn = res.data.content;
      }
    },
    /* 监听表格数据变化 */
    handleTableRowChange(row, fieldName, index, tableData) {
      // console.log(333333333);
      // console.log(row);
      // console.log(fieldName);
      // console.log(index);

      switch (fieldName) {
        case "price": // 判断单价
          // 金额 = 本次回收 * 单价
          row.amount = Number(
            accMul(row.price, row.thisReceivedNumber, this.amountDecimal)
          ).toFixed(this.amountDecimal);
          break;
        case "amount": // 判断金额
          // 单价 = 金额 / 本次回收
          row.price = Number(
            accDiv(row.amount, row.thisReceivedNumber, this.priceDecimal)
          ).toFixed(this.priceDecimal);
          break;
        case "thisReceivedNumber": // 本次回收
          // 金额 = 本次回收 * 单价
          row.amount = Number(
            accMul(row.price, row.thisReceivedNumber, this.amountDecimal)
          ).toFixed(this.amountDecimal);
          break;
      }
    },
  }
};
</script>

<style lang="scss" scoped>
.app-container {
  .title {
    padding-bottom: 10px;
    font-size: 16px;
    font-weight: bold;
  }

  .el-table {
    ::v-deep .el-date-editor {
      width: 190px;
      ::v-deep .el-input--prefix .el-input__inner {
        padding-left: 25px;
        ::v-deep .el-input__icon::after {
          width: 0;
          height: 0;
        }
      }
    }
  }
}

// 回单记录
.el-dialog__wrapper.record-dialog {
  ::v-deep .el-dialog__header {
    padding: 0;
  }
  ::v-deep .el-dialog__headerbtn {
    top: 14px;
  }
  ::v-deep .el-dialog__body {
    padding: 10px 20px;
  }
}
::v-deep .el-table__header {
  .cell {
    min-width: 40px;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
/* 回单操作按钮 */
.foote {
  display: flex;
  justify-content: space-between;
  align-items: center;
  .operationBut {
    padding-top: 10px;
  }
}
.loss-number {
  ::v-deep .el-input__inner{
    color: red;
    border: 0.5px solid red;
  }
}
</style>
